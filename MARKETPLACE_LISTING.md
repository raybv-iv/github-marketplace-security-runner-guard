# RBVIV Org Security & Runner Deprecation Guard — GitHub Marketplace Listing

- **Publisher:** RBVIV Systems (`ops@rbviv-x402.workers.dev` | https://github.com/raybv-iv)
- **Marketplace Economics:** **95% publisher net keep / 5% flat GitHub Marketplace fee** (effective standard tier).
- **Architecture:** 100% stateless webhook + scheduled cron worker (zero database state required).

## Key Capabilities

1. **Post-April-21-2026 Code Security Configuration Enforcement:** Automatically intercepts `repository.created` and `repository.publicized` webhooks, inspects the repository's attached Organization Code Security Configuration, and attaches the organization's baseline configuration (`secret_scanning: enabled`, `secret_scanning_push_protection: enabled`, `dependabot_alerts: enabled`) whenever a new repository launches unattached or with weakened posture.
2. **September-2026 Actions Runner Deprecation Poller:** Queries `GET /actions/runners/deprecations/{version}` alongside `GET /orgs/{org}/actions/runners` to detect self-hosted runner agents approaching mandatory brownout or hard sunset dates, publishing actionable Check Runs before CI pipelines break.
