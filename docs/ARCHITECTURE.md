# Architecture and deployment gates

Local core -> approved organization intake -> source and domain deduplication -> CRM records -> permission and suppression -> authorized correspondence review -> Gmail synchronization -> message events -> reporting.

300+ new organizations/day is a research KPI; not a quota for addresses harvested or messages sent. Use approved organization datasets and official public business sources; retain provenance. Never circumvent site restrictions or Google policies.

## Roadmap
1. Local SQLite baseline and deterministic synthetic tests.
2. Versioned API with authenticated identity, tenant authorization, migrations, retention and encrypted storage. Workspace argument in the CLI is logical scoping only, not an authorization boundary.
3. Google OAuth with minimum scopes, explicit mailbox consent and server-side encrypted tokens. Incremental Gmail history, cursor persistence, resync on expired history, deduplicated metadata, reply threading, opt-out review. No unsolicited delivery or provider-limit evasion. See https://developers.google.com/workspace/gmail/api/guides/sync and https://developers.google.com/workspace/workspace-api-user-data-developer-policy.
4. Optional OpenAI and Gemini SDKs: disabled by default; use sanitized approved input; no Gmail data exported to inference until Google limited-use/privacy requirements and user consent are validated. Enforce explicit cost ceiling before any network inference.
5. Prefect scheduled research over approved sources and retry-safe synchronization; no automated sending or scraping.
6. Website integrates through authenticated server-to-server API; do not expose local database or credentials. Deployment and authentication are not yet implemented.
