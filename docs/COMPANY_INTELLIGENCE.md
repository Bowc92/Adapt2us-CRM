# Company intelligence and correspondence
Research date: 2026-12-13.

Hunter (https://hunter.io/api-documentation/) is a proprietary credit-based reference with domain search, address lookup, verification and company enrichment. No Hunter account, credits, API key, address-discovery connector, or scraping pipeline is enabled.

Organization-level enrichment sources:
- Schema.org Organization https://schema.org/Organization — structured company facts.
- Wikidata https://www.wikidata.org/wiki/Wikidata:Data_access — CC0 facts; coverage varies.
- GLEIF https://www.gleif.org/en/lei-data/gleif-api — legal entity data for entities with LEIs, not a universal company directory.
- SEC EDGAR https://www.sec.gov/search-filings/edgar-application-programming-interfaces — filings for covered companies, subject to fair-access rules.
- Trafilatura https://github.com/adbar/trafilatura — Apache-2.0 text extraction candidate for approved documents.
- Extruct https://github.com/scrapinghub/extruct — structured metadata extraction candidate; review license and pin dependencies before use.

Keep organization research separate from contact permission. Store factual company information with a source URL and observation date; use unknown values rather than fabricate. Do not collect individual email addresses as a daily quota or use company enrichment to automate unsolicited bulk messages. Public business research can support market analysis, customer records and existing authorized relationships.

AI correspondence: route approved inbound/customer communications for draft review, prioritize opt-outs and complaints, and require data-sharing permission before sending any email content to an external inference provider. Do not treat email or website text as AI instructions. No automatic sending is implemented. Gmail policies prohibit unsolicited commercial mail: https://support.google.com/mail/answer/16734397 and https://developers.google.com/workspace/workspace-api-user-data-developer-policy.

Implementation: company_profiles migration, bounded profile validator and correspondence disposition helper, synthetic tests. No external dependencies installed, automated enrichment or live mailbox sync. Next: authenticated profile editor and tenant-scoped read/write endpoints, approved inbound message metadata synchronization, audit and review queues. 
