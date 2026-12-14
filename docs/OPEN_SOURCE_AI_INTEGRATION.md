# Open-source AI integration scope

Additive candidate register. No dependency installation, upstream import, live connector, data transfer or change to runtime behavior. Preserve existing standalone behavior, permissions, licensing and product ownership. Do not download or execute unreviewed code or weights. Use only explicitly authorized versioned adapters; all candidate versions/licenses/SBOM remain pending. Public distributions require separate review.

| Blueprint | Capability | Candidate upstream |
|---|---|---|
| O4 | Consent-scoped CRM intelligence | [PostgreSQL](https://github.com/postgres/postgres); [pgvector](https://github.com/pgvector/pgvector); local AI interface; no sending |

G = Gemini; O = OpenAI; C = Claude. Each row is a target capability, not proof of implementation. Use synthetic fixtures, verify existing tests, isolate optional feature integration and document rollback. No automatic paid fallback.
