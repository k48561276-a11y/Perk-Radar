import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { visible, offers } from '../catalog.mjs'
import { locales } from '../locale.mjs'
import { siteBase } from '../site/config.mjs'
import { parseDocument, DomUtils as dom } from 'htmlparser2'
import { createHash } from 'node:crypto'
const base = siteBase()
const root = process.argv.includes('--docs') ? 'docs/' : 'dist/public/'
const read = (f) => readFile(root + f, 'utf8')
const refs = (html, re) => Array.from(html.matchAll(re), (m) => m[1])
const sitemap = await read('sitemap.xml')
const urls = refs(sitemap, /<loc>(.*?)<\/loc>/g)
const index = new Set(urls)
const data = JSON.parse(await read('catalog.json'))
const live = visible(offers, Date.parse(data.asOf))
assert.equal(index.size, live.length * 2 + locales.length)
assert.deepEqual(
  live.map((x) => x.id),
  data.items.map((x) => x.id),
)
const checked = new Set()
for (const url of urls) {
  assert.ok(url.startsWith(base))
  const page = await read(url.slice(base.length) + 'index.html')
  assert.ok(page.includes('rel="canonical" href="' + url + '"'))
  assert.equal(JSON.parse(refs(page, /<script type="application\/ld\+json">(.*?)<\/script>/g)[0]).url, url)
  assert.ok(page.includes('property="og:image"'))
  assert.ok(page.includes('name="description"'))
  const variants = refs(page, /hreflang="[^"]+" href="([^"]+)"/g)
  assert.equal(variants.length, url.includes('/offers/') ? 3 : 9)
  for (const lang of variants) assert.ok(index.has(lang))
  for (const link of refs(page, / (?:href|src)="([^"]+)"/g)) {
    const dest = new URL(link.replaceAll('&amp;', '&'), url)
    if (!dest.href.startsWith(base)) {
      assert.equal(dest.protocol, 'https:')
      continue
    }
    const abs = dest.href.split(/[?#]/)[0]
    if (abs.endsWith('/')) assert.ok(index.has(abs), 'Unknown route ' + abs)
    else if (!checked.has(abs)) {
      await stat(root + abs.slice(base.length))
      checked.add(abs)
    }
  }
}
const seed = JSON.parse(
  refs(await read('index.html'), /<script id="seed" type="application\/json">(.*?)<\/script>/gs)[0],
)
assert.deepEqual(seed.news, [])
for (const x of seed.sources)
  for (const key of Object.keys(x)) assert.ok(['name', 'url', 'ok', 'lastOK', 'count'].includes(key))
const rss = parseDocument(await read('feed.xml'), { xmlMode: true })
assert.equal(dom.getElementsByTagName('item', rss).length, live.length)
assert.ok((await read('robots.txt')).includes(base + 'sitemap.xml'))
const zip = await readFile(root + 'Perk-Radar.zip')
assert.equal(createHash('sha256').update(zip).digest('hex'), (await read('SHA256SUMS.txt')).split(' ')[0])
console.log(
  'Validated',
  urls.length,
  'canonical URLs, alternate links, static assets, feeds, public schema and ZIP',
)
