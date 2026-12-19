# GitHub Marketplace (GitHub Apps & Actions Security) — Official v2.3.0 Store Listing

- **Studio Publisher:** `RBVIV Systems` (`ops@rbviv-x402.workers.dev` | `https://github.com/raybv-iv` | `https://apify.com/rbviv-systems`)
- **Canonical Package & Version:** `github-marketplace-security-runner-guard v2.3.0 (@rbviv-systems/github-marketplace-security-runner-guard)` (`Storefront Suite v2.3.0` — Verified `2026-12-18`)
- **Portfolio Alignment:** Track 09 — GitHub Marketplace Stateless Security & Runner App ($0.00 Listing Fee, 95% Publisher Keep, 2-Workflow Preview Cap)

## Buyer Value Proposition Headline
**Auto-Attach Post-April-2026 GitHub Org Code Security Configs & Catch Self-Hosted Actions Runner Brownouts Before CI Pipelines Break**

## Store Card Short Description (`124 / 132` chars)
Stateless GitHub App enforcing Org Code Security Configs on new repos & polling runner sunsets with SARIF Check Runs in <1s.

## Why Buyers, Engineers & Enterprise Teams Install on Day One
Platform engineering and DevSecOps leads face two recurring GitHub operational failures: (1) developers create or publicize repositories that launch unattached to the organization's post-April-21-2026 **Code Security Configuration** (leaving secret scanning, push protection, or Dependabot disabled during critical initial commits); and (2) self-hosted Actions runner fleets miss mandatory GitHub runner version brownouts and hard sunsets (`GET /actions/runners/deprecations`), halting production deployments overnight. **RBVIV Org Security & Runner Deprecation Guard (`github-marketplace-security-runner-guard` `v2.3.0`)** enforces both automatically via a 100% stateless zero-database architecture.

- **Instant `repository.created` & `repository.publicized` Drift Remediation:** Attaches your baseline Org Code Security Configuration (`secret_scanning`, `secret_scanning_push_protection`, `dependabot_alerts`) within milliseconds of repo creation.
- **Proactive Runner Sunset SARIF Check Runs:** Polls org/repo runner versions against GitHub's official runner deprecation schedule and posts copyable upgrade diffs directly onto pull requests before CI brownouts occur.
- **Zero Source-Code Clone Required:** Operates purely on metadata, runner versions, and security-configuration REST endpoints (zero `contents: read` access needed for org posture enforcement).

## Interactive `<1s` Demo & 10-Second Onboarding Flow
1. Install **RBVIV Org Security & Runner Deprecation Guard** from GitHub Marketplace (or run the companion `action.yml` step) — an interactive `<1s` **Dry-Run Check Run Summary** posts a sample graded Org Security & Runner Fleet Scorecard immediately.
2. Test live protection on your **Free Preview Tier (`2-workflow / 5-repo` preview cap)** to verify automatic Org Code Security Configuration attachment and self-hosted runner version diagnostics.
3. Click **Copy Runner Upgrade & Workflow Patch** from the Check Run annotation, or upgrade in 2 clicks on GitHub Marketplace (`Team Guard $29/mo` / `Enterprise Fleet $99/mo`) or via `$0.015/call` `x402` MCP CI verification.

## Free-vs-Pro ROI & Pricing Comparison

| Capability | Free Open-Source & Preview (`$0`) | Team Guard (`$29/mo`) | Enterprise Fleet (`$99/mo`) | Metered `x402` Storefront & PR Gate |
| :--- | :--- | :--- | :--- | :--- |
| `<1s` Dry-Run Security & Runner Check Run | Unlimited | Unlimited | Unlimited | Included |
| Protected Repositories & Workflows | **2 Workflows / Up to 5 Repos** | Up to 100 Repositories | Up to 5,000 Repositories | Pay-Per-PR (`$0.015/call` Base USDC) |
| Auto-Attach Org Code Security Configuration | Preview / Public OSS | Real-Time `created` + `publicized` | Multi-Org Baseline Enforcement | WCAG 2.2 / EU EAA / UCP PR Gate |
| Runner Deprecation Poller & SARIF Patches | 2-Workflow Preview Cap | Daily Cron + PR Check Runs | Fleet-Wide Runner Sunset Matrix | SHA-256 Signed Compliance Digest |
| Billing & Platform Keep (`$0` Listing Fee) | GitHub Marketplace 1-Click | **95% Net Keep** (GitHub Billing) | **95% Net Keep** (GitHub Billing) | [Connect `x402` MCP](https://x402-edgar-fda-mcp.rbviv-x402.workers.dev/mcp) |

## Core Capabilities & Technical Feature Breakdown
1. **Post-April-21-2026 Code Security Configuration Enforcer:** Listens to `repository` and `organization` webhooks, detects unattached or weakened repositories, and enforces baseline `secret_scanning`, `secret_scanning_push_protection`, and `dependabot_alerts` configurations automatically.
2. **Actions Self-Hosted Runner Deprecation Poller:** Cross-references `GET /orgs/{org}/actions/runners` agent versions against `GET /actions/runners/deprecations/{version}`, flagging upcoming brownout windows 14–30 days before pipelines fail.
3. **1-Click Copyable Runner Bootstrap & Dockerfile Diffs:** Posts clean GitHub Check Run summaries with exact runner binary SHA-256 upgrade commands and ephemeral `--ephemeral` hardening flags.
4. **Tight Public Funnel Preview Cap (`2 Workflows / 5 Repos`):** Public repo `raybv-iv/github-marketplace-security-runner-guard` acts strictly as a thin-client conversion funnel while keeping multi-org orchestration and commercial webhook workers private.
5. **Unified CI/CD Compliance Bridge:** Optional workflow step invokes `https://x402-edgar-fda-mcp.rbviv-x402.workers.dev/mcp` (`$0.015/call`) to gate storefront PRs on WCAG 2.2 AA, EU EAA, and `/.well-known/ucp` readiness.

## Transparent Pricing Tiers & `$0.00` Day-1 Capital Discipline
- **Day-1 `$0.00` Fee & 95% GitHub Marketplace Keep:** `$0.00` listing cost, **95% net publisher revenue share** (5% flat GitHub Marketplace fee), and `$0.00/month` idle serverless webhook burn.
- **Free Preview Cap:** Strictly capped at **2 monitored workflows across up to 5 repositories** (plus unlimited `<1s` dry-run sample mode) to drive clean team upgrades.
- **GitHub Marketplace Monthly Plans:**
  - `free-open-source`: `$0.00/month` (`2` workflows / `5` repos max)
  - `team-guard`: `$29.00/month` (up to `100` repositories, unlimited workflows)
  - `enterprise-fleet`: `$99.00/month` (up to `5,000` repositories, unlimited self-hosted runners, priority SLA)
  - **Companion Migration ROI Calculator:** https://raybv-iv.github.io/forced-migration-2027-calculators/.

## Security, Zero-Data-Retention Privacy & Anti-Copy Posture
- **Least-Privilege Metadata-Only Permissions:** Requests only `administration: write` (security config attachment), `security_events: read`, `organization_self_hosted_runners: read`, `checks: write`, and `metadata: read` — **never requests `contents: read` or source-code clone access**.
- **100% Stateless HMAC-Verified Webhooks:** Validates `X-Hub-Signature-256` on every event transiently in memory with zero database persistence of customer repository names or secrets.
- **Anti-Copy Architecture:** Commercial worker logic remains private under `RBVIV Systems`; public GitHub Action wrapper enforces the 2-workflow cap server-side.

## Visual Merchandising & v2.3.0 Storefront Gallery Mapping
- `01_screenshot_instant_scorecard_1280x800.png` — **Instant `<1s` Graded `A-F` Scorecard & Risk Breakdown (`1280x800`):** 2x-supersampled zero-EXIF dark-slate (`#0B101B`) interface preview displaying live severity filter pills, quantified financial/regulatory exposure, and zero-blank-screen sample telemetry.
- `02_screenshot_one_click_fix_diff_1280x800.png` — **1-Click Remediation Diff & Cryptographic Receipt View (`1280x800`):** Side-by-side comparison of failing vs. compliant configurations, copyable production patch blocks, and SHA-256 verification digests.
- `03_screenshot_pro_batch_ci_unlock_1280x800.png` — **Transparent Preview Meter & Pro Scaling Drawer (`1280x800`):** Displays exact free preview usage alongside frictionless native marketplace billing, `$0.015/call` Base USDC `x402` MCP automation, and `$0.025/page` Apify batch execution.
- `marquee_promo_1320x560.png` & `small_promo_440x280.png` — **Canonical V-Prism Brand Banners:** High-contrast `#38BDF8` center-diamond V-prism emblem at `(0.50, 0.36)` with zero EXIF metadata chunks.
- `og_social_preview_1200x630.png` & `icon.svg` (`16px..1024px`) — **Cross-Portal Social & Vector Icon Kit:** Crisp geometric studio emblems for partner directories, Slack unfurls, and documentation hubs.

## Exact Portal Submission & Verification Checklist
1. **Studio Identity Gate:** Publisher `RBVIV Systems` | Support `ops@rbviv-x402.workers.dev` | GitHub Org/User `https://github.com/raybv-iv` | Apify `https://apify.com/rbviv-systems` (`0` PII).
2. **Pre-Flight Unit Test Gate:** Run `node --test tests/githubApp.test.js` (confirm webhook HMAC validation, 2-workflow preview cap, security-config attachment, and runner deprecation Check Run tests exit `0`).
3. **GitHub Marketplace Submission (`$0.00` Fee):** Load `marketplace-listing.json` plans (`$0` / `$29` / `$99`), verify `marketplace_purchase` webhook handler, attach `PRIVACY_POLICY.md` and `v2.3.0` V-prism gallery assets, and submit under **Security & Continuous Integration**.

## Verified Live Conversion & Support Endpoints
- **Live Base USDC `x402` MCP Endpoint (`$0.015/call`):** https://x402-edgar-fda-mcp.rbviv-x402.workers.dev/mcp
- **Apify Store Batch Auditors (`$0.025/page`+):** https://apify.com/rbviv-systems
- **Interactive Readiness & Regulatory Fee Calculators (`$0`):** https://raybv-iv.github.io/eu-ai-act-fee-calculator-pages/agent-readiness.html
- **Studio Repository Hub:** https://github.com/raybv-iv
- **Enterprise B2B Scope, DPA & Support Desk:** mailto:ops@rbviv-x402.workers.dev

## High-Intent Marketplace Search Tags
`github-marketplace`, `code-security-configuration`, `self-hosted-runners`, `secret-scanning`, `devsecops`, `github-actions`, `sarif`
