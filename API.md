# Data and adapters · 接口与来源

All endpoints are read-only HTTP GET. The archive works without a server. Local endpoints only accept the loopback host and configured port. Static endpoints have no service-level availability promise. Poll no more than hourly.

| Path | Scope | Response |
| --- | --- | --- |
| [catalog.json](https://k48561276-a11y.github.io/Perk-Radar/catalog.json) | Public snapshot | schema 1, asOf UTC timestamp and items. Only reviewed records visible at build time. |
| [daily.json](https://k48561276-a11y.github.io/Perk-Radar/daily.json) | Public snapshot | asOf, timezone and entries (IDs). Today's listings in Beijing plus expirations within 24 hours at build time. The dashboard recomputes this view while open. |
| [feed.xml](https://k48561276-a11y.github.io/Perk-Radar/feed.xml) | Public RSS 2.0 | Current catalog, with GUIDs based on material changes. A new verification date alone is silent. |
| /radar.json | Local tracker | at, items, sources and news. 503 before the first scan. News is unverified. A failed source retains its previous comparison baseline privately. |
| /feed.xml | Local tracker | Public catalog plus at most 150 alert events from the last 14 days, including unverified leads. |
| /stats.json | Optional alternate worker only | Daily aggregates. Missing storage can return 503. Browser activity is not a count of people. |

```js
const res = await fetch('https://k48561276-a11y.github.io/Perk-Radar/catalog.json')
if (!res.ok) throw Error('Catalog unavailable')
const { schema, items } = await res.json()
if (schema !== 1) throw Error('Unsupported schema')
const current = items.filter(x => !x.expires || Date.parse(x.expires) > Date.now())
console.table(current.filter(x => x.freeApi).map(x => [x.name[1], x.source]))
```

IDs are stable per offer. name, benefit and rule are Chinese and English pairs. source is the published evidence and url is the provider entry point. detail is a shareable English URL. reviewed is the calendar date of the last terms review. listed is the catalog inclusion time, independent of the start date. expires is an ISO instant or null. Unknown age, renewal and starts fields are null. Empty regions mean no confirmed positive market tags. Check excluded markets separately. A reviewed offer can still require eligibility checks. Context length and per-request input limits do not represent personal remaining credit.

## Add an adapter

Edit the trusted source registry in sources.mjs and supply a synchronous parse function on a source, or reuse the RSS, Atom and document parsers. The optional function receives the decoded text and source descriptor, and returns an array of normalised items. Use stable IDs, HTTPS URLs on the publisher's host, both languages for models, and the provider's actual pricing fields. Reject malformed input. Do not execute downloaded code.

```js
import { readSource } from './sources.mjs'
const spec = {
  name: 'Offline fixture', kind: 'rss', url: 'https://example.org/feed',
  parse(raw) {
    const { title } = JSON.parse(raw)
    if (typeof title !== 'string') throw Error('Missing title')
    return [{ id: 'post:example', title, url: 'https://example.org/post', publisher: 'Example' }]
  }
}
const result = await readSource(spec, null, async () => '{"title":"Free trial"}')
console.assert(result.ok && result.items.length === 1)
```

Keep fixtures offline. Check the baseline, changed terms, malformed response, HTTP 304, 429 cooldown, missing items and recovery. Declarations run as trusted application code. Review new network destinations and licensing before merge. This project does not collect API keys to check personal balances.
