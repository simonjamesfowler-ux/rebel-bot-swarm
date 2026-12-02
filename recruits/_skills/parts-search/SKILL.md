---
name: parts-search
description: "Use when finding trade parts and their prices online and writing a shopping list."
---

# parts-search

- Before any scripted fetch, read the site's robots.txt and terms and honour them. Never use a site's own search URL by script; find product pages with a web search.
- For each part: product name, code, price inc VAT and ex VAT, pack size, stock text word for word, URL and the date checked.
- Compare shops per unit: the price ex VAT divided by the pack size.
- Never invent a code or a price. If a part cannot be found, write NOT FOUND: <part> at <shop>.
- A page that blocks agents: try once, do not retry, and never change the user agent. Use the search snippet marked 'search snippet, not page-checked', or write NOT CHECKED.
- Pace: one page at a time, at most 10 pages per shop per job, a few seconds apart.
- UK prices shown to the public include VAT; ex VAT is the price divided by 1.2 at the standard rate, unless the page shows both.
- The shopping list is one printable file per job: shop, code, name, quantity, unit price, line total, shop totals, the overall total inc and ex VAT, and the date checked.
- Never log in, add to a basket, order or pay.

Shipped with Recruits v1.0.8 (2026-11-30).
