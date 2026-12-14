# ADAPT2US CRM

Standalone business relationship and correspondence management foundation. This repository contains newly authored generic code, not source copied from the private website.

## Run locally
Python 3.11+; no dependencies for the core.
```sh
python -m unittest discover -s tests -v
python -m crm.cli --db crm.sqlite init
python -m crm.cli --db crm.sqlite stats
```
See docs/COMPONENTS.md and docs/ARCHITECTURE.md. The research target is 300+ company records/day, not a delivery quota. No harvesting of email addresses, automated unsolicited sending, mailbox connections, or AI spending is enabled. No external credentials are required by the core. Do not store actual customer data in Git.

## Status
Initial local CRM core; external dependencies are candidates, not installed or audited. Website integration requires private deployment, authentication, tenant authorization and a versioned API.

## Commercial access and campaign studio
See [commercial SaaS design](docs/COMMERCIAL_SAAS.md). The cloud pilot requires authenticated identity plus an active paid subscription or an explicit internal grant. Apply both numbered migrations. Registration is unpaid by default; checkout and delivery are not enabled. Campaign drafts are tenant-scoped and never send messages. Live verification is pending.
