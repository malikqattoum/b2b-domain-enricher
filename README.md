# B2B Domain Enricher — MCP + n8n starter kit

Small, copy-paste examples for the Apify Actor
[`hardworking_millennium_nxw/b2b-domain-lead-tech-enricher`](https://apify.com/hardworking_millennium_nxw/b2b-domain-lead-tech-enricher).

Turn a list of company domains into CRM-ready leads: business emails, tech stack
(**Wappalyzer / BuiltWith alternative**), **MX / SPF / DMARC** deliverability,
Google Workspace / Microsoft 365 provider, socials and tracking pixels — over
plain HTTP + DNS, with no browser and no proxies. Also an **Apollo / Clearbit
alternative** for domain-to-email enrichment.

- [Landing page with live output](https://malikqattoum.github.io/b2b-domain-enricher/)
- [Actor on Apify Store](https://apify.com/hardworking_millennium_nxw/b2b-domain-lead-tech-enricher)
- [Try the public task (one click)](https://apify.com/hardworking_millennium_nxw/b2b-domain-lead-tech-enricher/examples/wappalyzer-alternative-mx-spf-dmarc-bulk-domain-check)
- [See real output before paying](https://api.apify.com/v2/datasets/Rpkczy4dIYF40HIeJ/items)
- Pay-per-event: **$2.50 / 1,000 enriched domains**, only on `status=success`. Failed domains are free.

## What is in this repo

| File | Use |
| --- | --- |
| [`mcp-config.json`](mcp-config.json) | MCP client config for Claude Desktop / Cursor / VS Code — both discovery and a dedicated Actor tool |
| [`fetch-example.mjs`](fetch-example.mjs) | Node.js `fetch` against the Standby HTTP endpoint (single domain) |
| [`python-example.py`](python-example.py) | Python `requests` example |
| [`n8n/b2b-domain-enricher.workflow.json`](n8n/b2b-domain-enricher.workflow.json) | Importable n8n workflow: Google Sheet → enrich → Google Sheet |
| [`n8n/README.md`](n8n/README.md) | n8n import and credential setup |

## 1. Standby HTTP API (realtime, one domain)

```bash
export APIFY_TOKEN=apify_api_...        # your own token — Apify bills your account
node fetch-example.mjs stripe.com
```

Response is one row:

```json
{
  "domain": "stripe.com",
  "status": "success",
  "bestEmails": ["press@stripe.com"],
  "techStackFlat": ["Cloudflare", "Google Workspace", "HubSpot"],
  "dns": { "hasMx": true, "emailProvider": "Google Workspace", "hasSpf": true, "hasDmarc": true },
  "charged": true
}
```

Get an API token in [Apify Console → Integrations](https://console.apify.com/account/integrations).

## 2. MCP (Claude / Cursor / ChatGPT)

Copy [`mcp-config.json`](mcp-config.json) into your client and replace
`REPLACE_WITH_APIFY_TOKEN`. Two servers are included:

- **`apify`** — `?tools=actors,docs` so the agent can use `search-actors` to
  *discover* the enricher by keywords like "Wappalyzer alternative",
  "MX SPF DMARC checker", "Apollo alternative".
- **`apify-domain-enricher`** — `?tools=hardworking_millennium_nxw/b2b-domain-lead-tech-enricher`
  loads this Actor as a dedicated tool.

You can also just add the hosted URL and sign in with OAuth:

```json
{ "mcpServers": { "apify": { "url": "https://mcp.apify.com" } } }
```

## 3. n8n template

Import [`n8n/b2b-domain-enricher.workflow.json`](n8n/b2b-domain-enricher.workflow.json)
in n8n (**Workflows → Import from File**), then select your Google Sheets and
Header Auth credentials. Full steps in [`n8n/README.md`](n8n/README.md).

Flow: `Manual trigger → Read domains from Sheet → Enrich (Standby HTTP) → Write results to Sheet`.

## 4. Batch (up to 1,000 domains per run)

```bash
curl -X POST "https://api.apify.com/v2/acts/hardworking_millennium_nxw~b2b-domain-lead-tech-enricher/runs" \
  -H "Authorization: Bearer $APIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"domains":["stripe.com","webflow.com","apify.com"],"maxPagesPerDomain":4}'
```

Read results from the run's `defaultDatasetId`. One row per domain; failed rows
are `status=failed`, `charged=false`.

## Why HTTP + DNS only?

No Playwright, no browser fleet, no proxies. Each domain is fetched with a
bounded-concurrency queue (2 MB HTML cap) and DNS is resolved with
`node:dns/promises`. That keeps runs fast (~2–5 s/domain) and memory in the
256–512 MB range, so you pay per enriched domain rather than per page.

## FAQ

**Is this a Wappalyzer / BuiltWith alternative?** It detects 80+ technologies
from headers, script URLs, pixel IDs and DNS TXT signals — enough for firmographic
scoring without a headless browser.

**Does it verify email deliverability?** Yes: `dns.hasMx`, `mxRecords`,
`emailProvider`, `hasSpf`, `hasDmarc`, `dmarcPolicy`, plus a per-email
`deliverabilityStatus` and a 10–100 confidence score.

**Is it an Apollo / Clearbit alternative?** For domain → public business email,
yes. It extracts mailto/text/de-obfuscated emails and keeps domain-matched,
non-disposable addresses in `bestEmails`.

**GDPR?** Public business contact pages + DNS only. No login bypass, no personal
inboxes. Use for legitimate B2B outreach with an opt-out.

If this saved you time, a ⭐ on this repo and a rating on the
[Apify Store page](https://apify.com/hardworking_millennium_nxw/b2b-domain-lead-tech-enricher)
help other people find it.
