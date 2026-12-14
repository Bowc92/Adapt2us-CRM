# CRM SaaS target: https://crm.adapt2us.com

Owner-approved target domain. Cloudflare deployment deferred until Codex/Work deployment access is available. No DNS, billing, secrets, or live cloud resources created here.

## Pilot
The Cloudflare Worker in cloud/ serves the responsive ADAPT2US interface directly, protecting every route with verified Cloudflare Access identity and active D1 membership. The UI uses a shared cloud data source, refreshes every 30 seconds while visible and on focus, and does not retain customer data in browser storage. This is online synchronization, not offline conflict resolution or push synchronization. The initial interface uses newly authored wordmark text and colors; private brand assets are not copied to this public repository.

Provision a D1 database, apply cloud/migrations/0001_initial.sql, create the Access application for the Worker, configure its exact audience, and bootstrap the first tenant and member using private administrator tooling. Copy wrangler.example.jsonc to a private config, fill actual IDs, and deploy only after a staging smoke test. The example is not deploy-ready without configuration. No Static Assets binding: direct Access context must reach the Worker. Disable preview and workers.dev bypasses. Verify all routes with anonymous, nonmember, viewer and authorized identities, including two separate tenants.

## SaaS evolution
Replace the one-membership pilot with a verified OIDC identity and explicit workspace selector, membership roles, invitations, billing (disabled until approved), audit retention, backups and restore tests. D1 is the canonical data store; use monotonic change cursors, idempotency keys and optimistic versions before adding offline edits. Consider Durable Objects WebSocket hibernation only when live push is justified. Never expose the D1 database or tenant secrets to clients.

## AI providers
Use a common task interface for approved data summarization, structured extraction, routing and draft suggestions. Lemonade is the preferred local inference pilot (https://github.com/lemonade-sdk/lemonade); keep it on a private host behind authenticated connectivity and never expose the raw inference server. A cloud Worker cannot directly reach a workstation localhost. Disable Lemonade cloud offload unless explicitly authorized. OpenAI Responses API and Gemini API remain optional; use server-side secrets, model allowlists, bounded input/output, no tool execution by default, privacy checks and a hard pre-reserved cost budget. No API spending authorized in this baseline. No automatic provider fallback.

## Documentation
https://developers.cloudflare.com/workers/configuration/routing/custom-domains/
https://developers.cloudflare.com/workers/configuration/cloudflare-access/
https://developers.cloudflare.com/d1/
https://developers.cloudflare.com/durable-objects/best-practices/websockets/
https://developers.openai.com/api/reference/responses/overview
https://developers.openai.com/api/docs/guides/your-data
https://ai.google.dev/gemini-api/docs
