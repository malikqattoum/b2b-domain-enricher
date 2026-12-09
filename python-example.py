"""Single-domain enrichment via the Apify Standby HTTP endpoint.

Usage: APIFY_TOKEN=apify_api_... python python-example.py stripe.com
"""
import json
import os
import sys

import requests

STANDBY = "https://hardworking-millenn-1--b2b-domain-lead-tech-enricher.apify.actor"
token = os.environ.get("APIFY_TOKEN")
if not token:
    raise SystemExit("Set APIFY_TOKEN to your own Apify API token.")

domain = sys.argv[1] if len(sys.argv) > 1 else "stripe.com"
response = requests.get(
    f"{STANDBY}/enrich",
    params={"domain": domain, "maxPages": 4},
    headers={"Authorization": f"Bearer {token}"},
    timeout=60,
)
body = response.json()
if not response.ok:
    raise SystemExit(f"{response.status_code}: {json.dumps(body)}")

print(json.dumps({
    "domain": body.get("domain"),
    "status": body.get("status"),
    "bestEmails": body.get("bestEmails"),
    "techStackFlat": body.get("techStackFlat"),
    "emailProvider": (body.get("dns") or {}).get("emailProvider"),
    "charged": body.get("charged"),
}, indent=2))
