'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const {
  verifyGitHubWebhookSignature,
  enforceOrgCodeSecurityConfiguration,
  auditOrgRunnersForDeprecations,
  handleMarketplacePurchaseEvent,
} = require('../src/app.js');

test('validates X-Hub-Signature-256 webhook HMAC using constant-time comparison', () => {
  const secret = 'gh_webhook_secret_rbviv';
  const rawBody = JSON.stringify({ action: 'created', repository: { id: 101 } });
  const sig = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

  assert.equal(verifyGitHubWebhookSignature({ rawBody, signatureHeader: sig, webhookSecret: secret }), true);
  assert.equal(
    verifyGitHubWebhookSignature({ rawBody: rawBody + 'x', signatureHeader: sig, webhookSecret: secret }),
    false
  );
});

test('attaches post-April-21-2026 Org Code Security Configuration onto newly created unattached repo', async () => {
  const requests = [];
  const mockFetch = async (url, options) => {
    requests.push({ method: options.method, url, body: options.body ? JSON.parse(options.body) : null });
    if (url.includes('/code-security/configurations/repositories')) {
      return { ok: true, status: 200, json: async () => [] };
    }
    if (url.endsWith('/code-security/configurations') && options.method === 'GET') {
      return {
        ok: true,
        status: 200,
        json: async () => [
          {
            id: 7701,
            name: 'Org-Default-Hardened',
            secret_scanning: 'enabled',
            secret_scanning_push_protection: 'enabled',
            dependabot_alerts: 'enabled',
          },
        ],
      };
    }
    if (url.endsWith('/code-security/configurations/7701/attach')) {
      return { ok: true, status: 202, text: async () => '' };
    }
    throw new Error(`Unexpected URL: ${url}`);
  };

  const res = await enforceOrgCodeSecurityConfiguration({
    installationToken: 'ghs_live_tok',
    eventAction: 'created',
    repository: { id: 5012, full_name: 'acme-corp/payments-api', private: true },
    organizationLogin: 'acme-corp',
    fetchImpl: mockFetch,
  });

  assert.equal(res.enforced, true);
  assert.equal(res.attachedConfigurationId, 7701);
  assert.equal(requests.length, 3);
  assert.deepEqual(requests[2].body, { scope: 'selected', selected_repository_ids: [5012] });
});

test('polls Sept-2026 GET /actions/runners/deprecations/{version} and flags brownout/expired self-hosted runners', async () => {
  const mockFetch = async (url) => {
    if (url.includes('/orgs/acme-corp/actions/runners')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          total_count: 3,
          runners: [
            { id: 1, name: 'build-linux-01', os: 'Linux', version: '2.317.0' },
            { id: 2, name: 'build-linux-02', os: 'Linux', version: '2.320.1' },
            { id: 3, name: 'build-win-01', os: 'Windows', version: '2.329.0' },
          ],
        }),
      };
    }
    if (url.endsWith('/actions/runners/deprecations/2.317.0')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          version: '2.317.0',
          deprecated: true,
          minimum_supported_version: '2.329.0',
          sunset_date: '2026-12-01T00:00:00Z',
          brownout_dates: ['2026-11-24T12:00:00Z'],
        }),
      };
    }
    if (url.endsWith('/actions/runners/deprecations/2.320.1')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          version: '2.320.1',
          deprecated: true,
          minimum_supported_version: '2.329.0',
          sunset_date: '2026-12-28T00:00:00Z',
          brownout_dates: ['2026-12-21T14:00:00Z'],
        }),
      };
    }
    if (url.endsWith('/actions/runners/deprecations/2.329.0')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          version: '2.329.0',
          deprecated: false,
          minimum_supported_version: '2.329.0',
        }),
      };
    }
    throw new Error(`Unexpected URL: ${url}`);
  };

  const report = await auditOrgRunnersForDeprecations({
    installationToken: 'ghs_live_tok',
    organizationLogin: 'acme-corp',
    referenceDateIso: '2026-12-17T00:00:00Z',
    fetchImpl: mockFetch,
  });

  assert.equal(report.totalRunners, 3);
  assert.equal(report.uniqueVersionsChecked, 3);
  assert.equal(report.deprecatedRunnerCount, 2);
  assert.equal(report.findings[0].severity, 'critical_expired');
  assert.equal(report.findings[1].severity, 'high_brownout_imminent');
  assert.equal(report.findings[1].daysRemaining, 11);
});

test('calculates exact 95% publisher keep / 5% flat fee on GitHub Marketplace purchase webhook', () => {
  const billing = handleMarketplacePurchaseEvent({
    action: 'purchased',
    marketplace_purchase: {
      account: { login: 'acme-corp', type: 'Organization' },
      plan: { slug: 'enterprise-fleet', monthly_price_in_cents: 9900 },
    },
  });

  assert.equal(billing.grossMonthlyCents, 9900);
  assert.equal(billing.githubFeeCents, 495);
  assert.equal(billing.netPublisherKeepCents, 9405);
  assert.equal(billing.netKeepRatio, 0.95);
  assert.equal(billing.entitlementActive, true);
});
