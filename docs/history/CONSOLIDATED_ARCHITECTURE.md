# CRM and Business Cloud relationship boundary
**Architecture reconciliation — 2026-12-13.** Target design, not a production audit. Historical references are not competing product requirements. Current owner decisions and framework v1.1 govern.

CRM owns customer records, company intelligence, consent, pipeline, permitted communication and campaign drafts. Native request-to-invoice workflow integrates BusinessProfile, jobs, estimates, customer portal and deterministic financial records through scoped contracts. Preserve historical research/CRM Builder candidate, not an automatic outreach engine. No unsolicited bulk messaging or address harvesting. Tenant separation and verified entitlements are required.

## Recovered architecture (Mermaid reconstruction)
```mermaid
flowchart TD
 A[Authorized tenant] --> B[Business Profile]
 B --> C[Customer and relationship records]
 C --> D[Lead and opportunity]
 D --> E[Quote and approved job]
 E --> F[Invoice reference and follow-up]
 C --> G[Consent and communications policy]
 G --> H[Reviewable correspondence]
 C --> I[Authorized company intelligence]
 D --> J[Business Cloud API]
```

## Historical register references
- Product requirements recovered from later conversation and architecture records; not a distinct row in the October/November 56-entry register.

These are scoped summaries and reconstructed diagrams, not a complete verbatim chat export. Retain original documents and existing repo architecture, test evidence, source, branches and licenses. Recover unavailable files in authorized private staging; never infer a source migration or current runtime readiness from this record. No production writes or paid resources. Product-owned data and independent operation take priority; use versioned authenticated adapters.
