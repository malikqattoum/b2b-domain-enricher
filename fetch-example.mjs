// Single-domain enrichment via the Apify Standby HTTP endpoint.
// Usage: APIFY_TOKEN=apify_api_... node fetch-example.mjs stripe.com
const STANDBY = 'https://hardworking-millenn-1--b2b-domain-lead-tech-enricher.apify.actor';

const token = process.env.APIFY_TOKEN;
if (!token) {
  console.error('Set APIFY_TOKEN to your own Apify API token.');
  process.exit(1);
}

const domain = process.argv[2] ?? 'stripe.com';
const url = new URL('/enrich', STANDBY);
url.searchParams.set('domain', domain);
url.searchParams.set('maxPages', '4');

const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
const body = await res.json();
if (!res.ok) {
  console.error(`${res.status}: ${JSON.stringify(body)}`);
  process.exit(1);
}

console.log(JSON.stringify({
  domain: body.domain,
  status: body.status,
  finalUrl: body.finalUrl,
  bestEmails: body.bestEmails,
  techStackFlat: body.techStackFlat,
  emailProvider: body.dns?.emailProvider,
  hasMx: body.dns?.hasMx,
  hasSpf: body.dns?.hasSpf,
  hasDmarc: body.dns?.hasDmarc,
  charged: body.charged,
}, null, 2));
