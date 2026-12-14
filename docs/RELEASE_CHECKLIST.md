# Codex / Cloudflare release checklist

Canonical target: https://crm.adapt2us.com
Repository: https://github.com/Bowc92/Adapt2us-CRM

1. Make repository private before importing proprietary website components, logos or internal design files. Review open-source licenses and dependency lockfiles.
2. Run Python unit tests and cloud Node unit tests; record exact commit and output. Apply D1 migration in isolated staging; test DB transaction rollback, duplicate intake and separate tenants.
3. Verify domain ownership and Cloudflare zone, confirm free-tier limits and no paid resource creation. Configure Worker-level Access, D1 bindings and actual audience; seed initial tenant/membership securely outside Git.
4. Test anonymous, nonmember, viewer and owner roles and direct route bypasses; verify two devices see identical persisted records within the refresh interval.
5. Import authorized private brand assets only in the private workspace. Check mobile, tablet, keyboard navigation and contrast.
6. Configure Lemonade host with Access service-token policy and cloud offload disabled, use local model approved for the device; test inference with synthetic input first. Rotate and securely store credentials.
7. Add atomic daily spend reservations and model-specific price metadata before enabling any OpenAI or Gemini request. Validate data-sharing/retention permissions. No automatic paid fallback.
8. Implement Gmail OAuth and history reconciliation for authorized correspondence, not unsolicited bulk delivery. Verify message deduplication, revocation, expired history and reply classification.
9. Add shared OIDC sign-on, explicit tenant selection, encrypted OAuth tokens, versioned synchronization and audit retention before commercial SaaS launch.
10. Deploy staging, verify release, then promote to crm.adapt2us.com. No deployment is recorded until the live route is verified.

Existing website integration remains a separate draft pull request; share versioned API contracts after the private deployment is authenticated.
