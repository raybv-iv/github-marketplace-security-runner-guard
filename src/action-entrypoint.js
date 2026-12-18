'use strict';

const fs = require('node:fs');
const { auditOrgRunnersForDeprecations } = require('./app.js');

async function runAction(env = process.env, fetchImpl = globalThis.fetch) {
  const token = env.INPUT_GITHUB_TOKEN || env.GITHUB_TOKEN || '';
  const org = env.INPUT_ORGANIZATION || (env.GITHUB_REPOSITORY ? env.GITHUB_REPOSITORY.split('/')[0] : '');
  const failOnDeprecated = String(env.INPUT_FAIL_ON_DEPRECATED_RUNNERS || 'true').toLowerCase() === 'true';

  if (!token || !org) {
    throw new Error('Both github_token and organization (or GITHUB_REPOSITORY) are required.');
  }

  const report = await auditOrgRunnersForDeprecations({
    installationToken: token,
    organizationLogin: org,
    referenceDateIso: new Date().toISOString(),
    fetchImpl,
  });

  if (env.GITHUB_OUTPUT) {
    fs.appendFileSync(env.GITHUB_OUTPUT, `deprecated_runner_count=${report.deprecatedRunnerCount}\n`);
    fs.appendFileSync(env.GITHUB_OUTPUT, `findings_json=${JSON.stringify(report.findings)}\n`);
  }

  if (failOnDeprecated && report.deprecatedRunnerCount > 0) {
    process.exitCode = 1;
  }
  return report;
}

if (require.main === module) {
  runAction().catch((err) => {
    console.error(err.message || err);
    process.exitCode = 1;
  });
}

module.exports = { runAction };
