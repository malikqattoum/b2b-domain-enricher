# n8n workflow: Google Sheet → B2B domain enrichment → Google Sheet

Importable workflow for the Apify Actor
[Domain Enricher](https://apify.com/hardworking_millennium_nxw/b2b-domain-lead-tech-enricher)
— a Wappalyzer / BuiltWith alternative plus MX/SPF/DMARC and email finder.

## Import

1. In n8n, open **Workflows → Import from File** and choose
   `b2b-domain-enricher.workflow.json`.
2. Open **Read domains from Sheet** and **Write results to Sheet**:
   - select your **Google Sheets OAuth2** credential,
   - set **Document ID** to your spreadsheet ID,
   - set **Sheet** to `Domains` (input) and `Results` (output), or rename to match yours.
3. Open **Enrich domain (Apify Standby)**:
   - create a **Header Auth** credential with Name `Authorization` and Value
     `Bearer <YOUR_APIFY_TOKEN>` ([get a token](https://console.apify.com/account/integrations)),
   - select that credential.
4. Put one column named `domain` in the `Domains` sheet (one domain per row).
5. Click **Test workflow**. Results are appended to `Results`.

## Sheet layout

**Domains** sheet:

| domain |
| --- |
| stripe.com |
| webflow.com |
| apify.com |

**Results** sheet columns (headers must match exactly):

`Domain`, `Status`, `Best emails`, `Tech stack`, `Email provider`, `MX`, `SPF`,
`DMARC`, `Final URL`, `Charged`, `Enriched at`.

## Notes

- The HTTP node calls
  `https://hardworking-millenn-1--b2b-domain-lead-tech-enricher.apify.actor/enrich?domain=...`.
  Apify authenticates the request with **your** token and bills your account.
- Failed domains come back with `status=failed` and `charged=false` — free.
- `maxPages=4` is set in the query string; raise it to find more emails.
- For large lists (up to 1,000 domains), prefer the Actor's **batch** input
  with a `domains` array instead of one request per row.
- Rate limit on the Standby endpoint is 60 requests/minute by default. Add a
  **Wait** node or lower concurrency for bigger sheets.

## Output fields

`bestEmails` (domain-matched, non-disposable), `techStackFlat` (80+ detected
technologies), `dns.emailProvider` (Google Workspace / Microsoft 365 / Zoho /
Proton / Cloudflare), `dns.hasMx`, `dns.hasSpf`, `dns.hasDmarc`, `trackingIds`
(GA4, GTM, Meta Pixel, HubSpot) and `charged`.
