# ADAPT2US CRM — mandatory open-source and zero-additional-spend policy

Effective 2026-12-13. Applies to development, staging and production.
1. Required software must use a verified OSI-approved license or be ADAPT2US-authored. Prefer permissive licenses; copyleft components require a documented compliance plan before integration.
2. Required proprietary APIs, paid credits, paid trials, commercial-only features and automatic paid fallback are prohibited. Existing Gmail and Cloudflare integrations may remain optional deployment adapters, not required dependencies; no additional costs authorized.
3. Local AI first: Lemonade with a hardware-compatible, commercially permitted open-weight model. Verify model license separately from inference runtime; open weights do not necessarily satisfy the OSI open-source AI definition. OpenAI/Gemini hosted services remain disabled by default and must not be needed for the core product.
4. Every dependency must have pinned version/commit, verified license, source location, transitive SBOM, vulnerability review and acceptance tests. A candidate is not an installed dependency. Review edition-specific terms and avoid importing proprietary enterprise code.
5. Protect the subscription gate, tenant isolation, approved internal roles, consent and suppression controls. No address harvesting or automated unsolicited bulk messaging; newsletter tooling is for authorized subscribers.
6. Zero software license fees do not imply zero hosting, electricity, hardware, domain, mailbox or payment processing costs. Card processing cannot be made fee-free simply by adopting open-source billing. No financial commitment without owner approval. If no equivalent exists, implement an owned alternative or report the gap.
7. Maintain portability: service interfaces for identity, persistence, workflow, AI, billing and messaging. Use existing infrastructure where feasible; verify quotas before deployment.

## Candidate replacement register
| Capability | Candidate | License / boundary | Upstream |
|---|---|---|---|
| Identity and SSO | Keycloak | Apache-2.0 | https://github.com/keycloak/keycloak |
| Billing | Kill Bill | Apache-2.0; processor fees separate | https://github.com/killbill/killbill |
| Local inference | Lemonade | Apache-2.0 | https://github.com/lemonade-sdk/lemonade |
| Alternate inference | llama.cpp | MIT | https://github.com/ggml-org/llama.cpp |
| Model | Qwen3 | Apache-2.0 open weights; exact checkpoint review | https://github.com/QwenLM/Qwen3 |
| Workflow | Prefect | Apache-2.0 self-hosted core | https://github.com/PrefectHQ/prefect |
| Visual workflow | Activepieces CE | MIT community code only | https://github.com/activepieces/activepieces |
| CRM reference | EspoCRM, Frappe CRM, Twenty | AGPL/mixed; reference only pending review | https://github.com/espocrm/espocrm ; https://github.com/frappe/crm ; https://github.com/twentyhq/twenty |
| Authorized newsletters | Listmonk | AGPL-3.0; independent service candidate | https://github.com/knadh/listmonk |
| Company facts | Wikidata, GLEIF, Schema.org | Source-specific data terms and coverage | https://www.wikidata.org/ ; https://www.gleif.org/ ; https://schema.org/Organization |
| Approved document extraction | Trafilatura, Extruct | Apache-2.0, BSD-3-Clause (verify exact release) | https://github.com/adbar/trafilatura ; https://github.com/scrapinghub/extruct |
| Runtime | workerd | Apache-2.0; not a complete D1/Access substitute | https://github.com/cloudflare/workerd |
| Portable data | PostgreSQL, SQLite | PostgreSQL license, public domain | https://www.postgresql.org/ ; https://sqlite.org/ |
| Reverse proxy | Caddy | Apache-2.0 core; plugin review | https://github.com/caddyserver/caddy |

Do not claim equivalent performance, coverage or compatibility without testing. Hunter's proprietary email database has no guaranteed free equivalent. Gmail is a proprietary service and an optional connector, not an open-source mail server. Cloudflare's hosted services are not open source simply because workerd is. The current Cloudflare pilot remains the requested deployment target; a fully self-hosted alternative needs adapter implementation. This register is a selection decision, not a completed dependency audit or installation.
