# Commercial CRM
Canonical domain: crm.adapt2us.com.

## Access
Cloudflare Access must authenticate every request (including sign-in via configured identity provider). After authentication, self-registration creates only an unpaid workspace owner. A server-side gate denies CRM pages and APIs unless an active subscription has a future paid-through epoch or an active, individually provisioned founder/developer/engineer grant exists for that membership. Internal grants confer owner capabilities within that tenant, not cross-tenant access. Privileged emails are not inferred or committed. Provision exact verified identities in private administrator tooling; require MFA and audit all grants/revocations. No self-service privilege escalation. The current pilot supports one active membership per identity; multiple memberships fail closed.

Public marketing landing and general consumer identity-provider onboarding must be added at the deployment layer; this pilot requires Access authentication before registration. Sign-out uses Access logout. No payment provider is connected. Checkout and portal are not live. Integrate Stripe or another approved billing provider only after prices and spending policy are approved. Use signed webhook verification, replay-safe event ledger, authoritative subscription reconciliation and revocation on expired/canceled subscription; never grant access from a browser checkout redirect. Test with sandbox before production.

## Competitive design
- Pipedrive: https://www.pipedrive.com/en/crm/features — visual deals, activity scheduling, synchronized email, reporting.
- Gmail mail merge: https://support.google.com/mail/answer/12921167 — authorized recipient campaigns and unsubscribe.
- GMass: https://workspace.google.com/marketplace/app/gmass_for_gmail/1009043385982 — mail merge UX reference; no paid account or integration activated.
- Listmonk: https://github.com/knadh/listmonk — AGPL-3.0, independent service candidate for permission-based newsletters.
- Mautic: https://github.com/mautic/mautic — GPLv3 or later, independent workflow reference.
- Hunter: https://hunter.io/ — research/verification UI reference only; do not implement address harvesting or unsolicited bulk delivery.

Campaign drafts and subscriber permission schema are initial foundations. No sending adapter, recipient export, or automatic sequences enabled. Before authorized bulk delivery, implement provable opt-in, revocation and bounce handling, unsubscribe, per-tenant enforcement, approval, provider terms and suppression recheck. Gmail prohibits unsolicited commercial bulk mail: https://support.google.com/mail/answer/16734397.

Next: Pipedrive-style deals and stage board, activity calendar, campaign draft GUI, Gmail authorized correspondence sync, consent-based newsletter provider pilot, payment webhook and production identity provider.
