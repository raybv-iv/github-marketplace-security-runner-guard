'use strict';

const fs = require('node:fs');
const { auditOrgRunnersForDeprecations } = require('./app.js');

/**
 * Direct-install GitHub Actions Node 20 entrypoint wrapping auditOrgRunnersForDeprecations
 * and emitting structured outputs to GITHUB_OUTPUT.
 */
async function runAction({
  env = process.env,
  fetchImpl = globalThis.fetch,
  referenceDateIso = undefined,
} = {}) {
  const installationToken = String(env.INPUT_GITHUB_TOKEN || env.GITHUB_TOKEN || '').trim();
  if (!installationToken) {
    throw new Error('Missing required input: github_token (INPUT_GITHUB_TOKEN)');
  }

  const organizationLogin = String(env.INPUT_ORGANIZATION || env.GITHUB_REPOSITORY_OWNER || '').trim();
  if (!organizationLogin) {
    throw new Error('Missing required input: organization (INPUT_ORGANIZATION)');
  }

  const rawFailFlag =
    env.INPUT_FAIL_ON_DEPRECATED_RUNNERS !== undefined
      ? String(env.INPUT_FAIL_ON_DEPRECATED_RUNNERS).trim().toLowerCase()
      : 'true';
  const failOnDeprecatedRunners = rawFailFlag !== 'false' && rawFailFlag !== '0' && rawFailFlag !== 'no';

  const effectiveReferenceDate =
    referenceDateIso || env.INPUT_REFERENCE_DATE_ISO || new Date().toISOString();

  const report = await auditOrgRunnersForDeprecations({
    installationToken,
    organizationLogin,
    referenceDateIso: effectiveReferenceDate,
    fetchImpl,
  });

  const outputs = {
    deprecated_runner_count: String(report.deprecatedRunnerCount),
    findings_json: JSON.stringify(report.findings),
  };

  if (env.GITHUB_OUTPUT) {
    const outputLines =
      `deprecated_runner_count=${outputs.deprecated_runner_count}\n` +
      `findings_json=${outputs.findings_json}\n`;
    fs.appendFileSync(env.GITHUB_OUTPUT, outputLines, 'utf8');
  }

  if (failOnDeprecatedRunners && report.deprecatedRunnerCount > 0) {
    const err = new Error(
      `Deprecated self-hosted Actions runners detected in ${organizationLogin}: ${report.deprecatedRunnerCount}`
    );
    err.report = report;
    err.outputs = outputs;
    throw err;
  }

  return {
    ...report,
    failOnDeprecatedRunners,
    outputs,
  };
}

if (require.main === module) {
  runAction().catch((err) => {
    process.stderr.write(`::error::${err && err.message ? err.message : String(err)}\n`);
    process.exitCode = 1;
  });
}

module.exports = {
  runAction,
};
