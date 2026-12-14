# ADAPT2US CRM — commercial product charter
Status: owner-directed product requirement, 2026-12-13. This is a target architecture and release acceptance standard, not a claim of production readiness.

## Product identity
Build ADAPT2US CRM as a standalone, sellable, multi-tenant SaaS product at https://crm.adapt2us.com, integrated with the ADAPT2US Business Cloud through versioned APIs and shared identity. ADAPT2US internal operations are a design partner, not the sole supported customer. No customer-specific assumptions in the core. Preserve the numeric 2 in the brand, existing approved visual identity when available, responsive and accessible interfaces. Do not publish private branding or proprietary source into the currently public repository without authorization.

## Product requirements
- Public product landing page, registration, verified sign-in, account recovery, onboarding, workspace invitations, subscription checkout and account/billing management.
- Tenant-scoped contacts, organizations, deals, activities, timelines, dashboards, imports and exports. Configurable pipelines and fields rather than hardcoded internal sponsorship logic.
- Permission-based campaigns, subscriber consent, suppression, message history, authorized mailbox sync, response drafting and AI-assisted workflows with review controls. No unsolicited bulk sending or address harvesting.
- Independent subscription entitlements and quotas, enforced on every server route and background job. Internal founder/developer/engineer exemptions assigned to explicitly verified identities by administrators, not self-assigned; tenant access separate from billing exemption. No shared customer data across tenants.
- Versioned provider interfaces for storage, identity, billing, AI, email and workflow. Open-source-first and zero new spend per OPEN_SOURCE_POLICY.md; external services are optional, disabled or explicitly configured. Local Lemonade inference preferred; cloud inference only with approved budget and privacy controls.
- Shared cloud persistence, mobile/desktop/tablet parity, retry-safe sync, idempotency, optimistic version checks and defined offline behavior.
- Customer-controlled export, deletion and retention; tenant lifecycle; encrypted secrets, audit trail, MFA for privileged accounts, least privilege, accessible UI and operational support.
- Maintain clear product documentation, onboarding, demo with synthetic data, API contracts, migrations, upgrade/rollback and backups. No real customer data in source control or demos.

## Release acceptance gates (all presently unverified unless evidence is separately recorded)
1. Product: end-to-end onboarding, CRM workflows, subscription activation/cancellation and entitlement revocation; responsive accessibility and browser testing.
2. Security: verified identity and billing webhook authenticity, replay safety, tenant isolation tested across all endpoints/jobs, internal grant revocation, threat model, vulnerability scan and secret review.
3. Reliability: deployment smoke test, data migration, sync conflict behavior, retry and recovery, backup/restore, monitoring, usage limits, realistic load and latency tests.
4. Commercial: license and model-weight compliance, dependency SBOM, product terms/privacy disclosures, support and refund/cancellation policies, billing reconciliation and tax/accounting review appropriate to launch markets.
5. Economics: estimate per-tenant hosting, support, AI and storage costs under expected usage; enforce resource ceilings. Pricing, plans, trial policy and payment provider remain owner decisions. No charges or paid commitments authorized by this charter.
6. Release: staging approval, versioned release notes, rollback procedure and verified production deployment. Never label the app production-ready until gates pass.

## Delivery stages
A. Internal alpha: local core and protected cloud pilot.
B. Private beta: isolated invited test tenants and sandbox billing, real workflow validation with approved data.
C. Commercial launch: verified operational, legal, billing and security gates; then accept paying customers.
D. Expansion: configurable plans, integrations, API/SDK, optional white label and enterprise features only after validation.

Every new feature must include its customer value, entitlement implications, tenant authorization, data lifecycle, cost impact, tests and migration/rollback considerations. Keep internal-only tools behind explicit permissions. Do not block development on unapproved plan prices; use configuration and sandbox fixtures instead.
