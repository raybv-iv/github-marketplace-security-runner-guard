'use strict';
/**
 * RBVIV Systems — GitHub Actions Supply-Chain Runner Guard (v2.1.0 Freemium + Paid Cloud Attestation)
 * Free Tier: Audits up to 2 workflow YAML files per repository for unpinned mutable tags.
 * Paid Commercial CI Tier: Multi-workflow monorepo scanning & signed attestation via Apify PPE or x402 Base USDC.
 */
const fs = require('fs');
const path = require('path');

const FREE_WORKFLOW_FILE_LIMIT = 2;

function scanWorkflowYamlContent(filename, yamlText) {
  const issues = [];
  const lines = String(yamlText || '').split(/\r?\n/);
  lines.forEach((line, idx) => {
    const m = line.match(/^\s*-?\s*uses:\s*([^@#\s]+)@([^\s#]+)/);
    if (m) {
      const ref = m[2].trim();
      if (!/^[a-f0-9]{40}$/i.test(ref)) {
        issues.push({ file: filename, line: idx + 1, action: m[1], mutableRef: ref, rule: 'PIN-40CHAR-SHA' });
      }
    }
    if (/pull_request_target\s*:/i.test(line)) {
      issues.push({ file: filename, line: idx + 1, rule: 'PR-TARGET-PRIVILEGE-BOUNDARY' });
    }
  });
  return { file: filename, passed: issues.length === 0, issues };
}

function auditWorkflowDirectory(workflowDir, env = process.env) {
  if (!fs.existsSync(workflowDir)) {
    return { tier: 'FREE_PREVIEW_2_WORKFLOWS', scannedFiles: 0, truncatedFiles: 0, results: [] };
  }
  const allFiles = fs.readdirSync(workflowDir).filter((f) => f.endsWith('.yml') || f.endsWith('.yaml')).sort();
  const hasPaidToken = Boolean((env.RBVIV_APIFY_TOKEN || '').trim() || (env.RBVIV_X402_PAYMENT || '').trim());
  const targetFiles = hasPaidToken ? allFiles : allFiles.slice(0, FREE_WORKFLOW_FILE_LIMIT);
  const results = targetFiles.map((f) => scanWorkflowYamlContent(f, fs.readFileSync(path.join(workflowDir, f), 'utf8')));
  return {
    tier: hasPaidToken ? 'PAID_COMMERCIAL_CI' : 'FREE_PREVIEW_2_WORKFLOWS',
    paymentRequiredForFullRepo: !hasPaidToken && allFiles.length > FREE_WORKFLOW_FILE_LIMIT,
    scannedFiles: targetFiles.length,
    truncatedFiles: hasPaidToken ? 0 : Math.max(0, allFiles.length - FREE_WORKFLOW_FILE_LIMIT),
    upgradeEndpoints: {
      apifyStore: 'https://apify.com/rbviv-systems/wcag-eaa-storefront-auditor',
      x402Gateway: 'https://x402-edgar-fda-mcp.rbviv-x402.workers.dev/mcp',
    },
    results,
  };
}

module.exports = { FREE_WORKFLOW_FILE_LIMIT, scanWorkflowYamlContent, auditWorkflowDirectory };
