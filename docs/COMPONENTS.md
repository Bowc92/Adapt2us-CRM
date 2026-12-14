# Open-source component register
Initial upstream documentation review, 2026-12-13. No code copied, no pinned dependency audit yet.

| Project | Upstream | License (preliminary) | Disposition |
|---|---|---|---|
| Twenty | https://github.com/twentyhq/twenty | AGPL / mixed | Reference only |
| EspoCRM | https://github.com/espocrm/espocrm | AGPL-3.0 | Reference only |
| Frappe CRM | https://github.com/frappe/crm | AGPL-3.0 | Reference only |
| FastAPI | https://github.com/fastapi/fastapi | MIT | API candidate |
| SQLAlchemy | https://github.com/sqlalchemy/sqlalchemy | MIT | Persistence candidate |
| Prefect | https://github.com/PrefectHQ/prefect | Apache-2.0 | Preferred orchestration candidate |
| Temporal | https://github.com/temporalio/temporal | MIT | Alternative for scale |
| Pydantic AI | https://github.com/pydantic/pydantic-ai | MIT | AI orchestration candidate |
| OpenAI SDK | https://github.com/openai/openai-python | Apache-2.0 | Optional provider |
| Gemini SDK | https://github.com/googleapis/python-genai | Apache-2.0 | Optional provider |
| Google API Python Client | https://github.com/googleapis/google-api-python-client | Apache-2.0 | Optional Gmail adapter |
| Python Email Validator | https://github.com/JoshData/python-email-validator | CC0-1.0 | Authorized contact validation candidate |
| Datasette | https://github.com/simonw/datasette | Apache-2.0 | Local reporting candidate |

Before adoption: pin version and hashes, inspect license text and transitive dependencies, generate SBOM, run security scans and tests. SDK licenses do not make external inference services free or open-source. No dependencies installed by this commit.
