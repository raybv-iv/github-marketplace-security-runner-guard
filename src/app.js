'use strict';

const crypto = require('node:crypto');

const GITHUB_API_BASE = 'https://api.github.com';
const GITHUB_API_VERSION = '2026-03-10';
const ORG_SECURITY_CONFIG_CUTOFF_ISO = '2026-04-21T00:00:00Z';

/**
 * Constant-time X-Hub-Signature-256 verification against raw webhook body bytes.
 */
function verifyGitHubWebhookSignature({ rawBody, signatureHeader, webhookSecret }) {
  if (!rawBody || !signatureHeader || !webhookSecret) {
    return false;
  }
  if (!signatureHeader.startsWith('sha256=')) {
    return false;
  }
  const expected =
    'sha256=' +
    crypto
      .createHmac('sha256', webhookSecret)
      .update(Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(String(rawBody), 'utf8'))
      .digest('hex');

  const a = Buffer.from(signatureHeader, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function githubRestRequest({
  token,
  method,
  path,
  body = undefined,
  fetchImpl = globalThis.fetch,
}) {
  const response = await fetchImpl(`${GITHUB_API_BASE}${path}`, {
    method,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': GITHUB_API_VERSION,
      'User-Agent': 'RBVIV-Systems-SecurityRunnerGuard/2.0.0 (+https://github.com/raybv-iv)',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (response.status === 204 || response.status === 202) {
    const text = typeof response.text === 'function' ? await response.text() : '';
    return { status: response.status, data: text ? JSON.parse(text) : {} };
  }
  if (!response.ok) {
    throw new Error(`GitHub API ${method} ${path} failed with HTTP ${response.status}`);
  }
  return { status: response.status, data: await response.json() };
}

/**
 * Enforces post-April-21-2026 Organization Code Security Configurations on newly created
 * or publicized repositories (replacing deprecated legacy per-org boolean toggles).
 */
async function enforceOrgCodeSecurityConfiguration({
  installationToken,
  eventAction,
  repository,
  organizationLogin,
  fallbackConfigName = 'RBVIV-SOC2-Baseline-2026',
  fetchImpl = globalThis.fetch,
}) {
  if (!['created', 'publicized'].includes(eventAction)) {
    return { enforced: false, reason: `Ignored repository action: ${eventAction}` };
  }

  // 1. Check current repository security configuration attachment
  const currentResp = await githubRestRequest({
    token: installationToken,
    method: 'GET',
    path: `/orgs/${organizationLogin}/code-security/configurations/repositories?per_page=100`,
    fetchImpl,
  });

  const attachments = Array.isArray(currentResp.data) ? currentResp.data : [];
  const existing = attachments.find((entry) => entry?.repository?.id === repository.id);

  if (
    existing &&
    existing.status === 'attached' &&
    existing.configuration?.secret_scanning === 'enabled' &&
    existing.configuration?.secret_scanning_push_protection === 'enabled' &&
    existing.configuration?.dependabot_alerts === 'enabled'
  ) {
    return {
      enforced: false,
      alreadyCompliant: true,
      configurationId: existing.configuration.id,
      postApril2026Model: ORG_SECURITY_CONFIG_CUTOFF_ISO,
    };
  }

  // 2. Discover organization configurations and pick default or baseline configuration
  const configsResp = await githubRestRequest({
    token: installationToken,
    method: 'GET',
    path: `/orgs/${organizationLogin}/code-security/configurations`,
    fetchImpl,
  });
  const configs = Array.isArray(configsResp.data) ? configsResp.data : [];

  let targetConfig = configs.find(
    (c) =>
      c.secret_scanning === 'enabled' &&
      c.secret_scanning_push_protection === 'enabled' &&
      c.dependabot_alerts === 'enabled'
  );

  // 3. If org lacks a compliant configuration, create one automatically
  if (!targetConfig) {
    const createdResp = await githubRestRequest({
      token: installationToken,
      method: 'POST',
      path: `/orgs/${organizationLogin}/code-security/configurations`,
      body: {
        name: fallbackConfigName,
        description: 'Automated post-April-21-2026 baseline enforced by RBVIV Systems',
        advanced_security: repository.private ? 'enabled' : 'not_set',
        dependabot_alerts: 'enabled',
        dependabot_security_updates: 'enabled',
        secret_scanning: 'enabled',
        secret_scanning_push_protection: 'enabled',
        enforcement: 'enforced',
      },
      fetchImpl,
    });
    targetConfig = createdResp.data;
  }

  // 4. Attach configuration to the newly created/publicized repository
  await githubRestRequest({
    token: installationToken,
    method: 'POST',
    path: `/orgs/${organizationLogin}/code-security/configurations/${targetConfig.id}/attach`,
    body: {
      scope: 'selected',
      selected_repository_ids: [repository.id],
    },
    fetchImpl,
  });

  return {
    enforced: true,
    alreadyCompliant: false,
    repositoryId: repository.id,
    repositoryFullName: repository.full_name,
    attachedConfigurationId: targetConfig.id,
    attachedConfigurationName: targetConfig.name,
    postApril2026Model: ORG_SECURITY_CONFIG_CUTOFF_ISO,
  };
}

/**
 * Polls the September-2026 GitHub Actions Runner Deprecation endpoint:
 * GET /actions/runners/deprecations/{version}
 * across all unique self-hosted runner versions in an organization.
 */
async function auditOrgRunnersForDeprecations({
  installationToken,
  organizationLogin,
  referenceDateIso = '2026-12-17T00:00:00Z',
  fetchImpl = globalThis.fetch,
}) {
  const runnersResp = await githubRestRequest({
    token: installationToken,
    method: 'GET',
    path: `/orgs/${organizationLogin}/actions/runners?per_page=100`,
    fetchImpl,
  });

  const runners = runnersResp.data?.runners || [];
  const uniqueVersions = [...new Set(runners.map((r) => r.version).filter(Boolean))];
  const versionMeta = new Map();

  for (const version of uniqueVersions) {
    const depResp = await githubRestRequest({
      token: installationToken,
      method: 'GET',
      path: `/actions/runners/deprecations/${encodeURIComponent(version)}`,
      fetchImpl,
    });
    versionMeta.set(version, depResp.data);
  }

  const refMs = Date.parse(referenceDateIso);
  const findings = [];

  for (const runner of runners) {
    const meta = versionMeta.get(runner.version);
    if (!meta || !meta.deprecated) continue;

    const sunsetMs = meta.sunset_date ? Date.parse(meta.sunset_date) : Infinity;
    const daysRemaining = Number.isFinite(sunsetMs)
      ? Math.ceil((sunsetMs - refMs) / (1000 * 60 * 60 * 24))
      : null;

    let severity = 'warning';
    if (daysRemaining !== null && daysRemaining <= 0) {
      severity = 'critical_expired';
    } else if ((daysRemaining !== null && daysRemaining <= 14) || Array.isArray(meta.brownout_dates) && meta.brownout_dates.length > 0) {
      severity = 'high_brownout_imminent';
    }

    findings.push({
      runnerId: runner.id,
      runnerName: runner.name,
      os: runner.os,
      currentVersion: runner.version,
      minimumSupportedVersion: meta.minimum_supported_version,
      sunsetDate: meta.sunset_date || null,
      brownoutDates: meta.brownout_dates || [],
      daysRemaining,
      severity,
    });
  }

  return {
    organization: organizationLogin,
    auditedAt: referenceDateIso,
    totalRunners: runners.length,
    uniqueVersionsChecked: uniqueVersions.length,
    deprecatedRunnerCount: findings.length,
    findings,
  };
}

/**
 * Processes GitHub Marketplace billing lifecycle webhooks (95% publisher keep / 5% fee).
 */
function handleMarketplacePurchaseEvent(payload) {
  const action = payload.action;
  const purchase = payload.marketplace_purchase;
  if (!purchase || !purchase.plan) {
    throw new Error('Invalid marketplace_purchase webhook payload');
  }
  const grossMonthlyCents = Number(purchase.plan.monthly_price_in_cents || 0);
  const githubFeeCents = Math.round(grossMonthlyCents * 0.05);
  const netPublisherKeepCents = grossMonthlyCents - githubFeeCents;

  return {
    action,
    accountLogin: purchase.account?.login || '',
    accountType: purchase.account?.type || 'Organization',
    planSlug: purchase.plan.slug || purchase.plan.name,
    grossMonthlyCents,
    githubFeeCents,
    netPublisherKeepCents,
    netKeepRatio: grossMonthlyCents > 0 ? Number((netPublisherKeepCents / grossMonthlyCents).toFixed(2)) : 1.0,
    entitlementActive: action !== 'cancelled',
  };
}

module.exports = {
  GITHUB_API_VERSION,
  ORG_SECURITY_CONFIG_CUTOFF_ISO,
  verifyGitHubWebhookSignature,
  enforceOrgCodeSecurityConfiguration,
  auditOrgRunnersForDeprecations,
  handleMarketplacePurchaseEvent,
};
