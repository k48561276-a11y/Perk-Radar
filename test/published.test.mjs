import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { parseDocument, DomUtils as dom } from 'htmlparser2'

const read = name => readFile(new URL('../docs/' + name, import.meta.url), 'utf8')
test('published snapshot has a matching RSS entry and both language pages per listing', async () => {
  const {items, schema} = JSON.parse(await read('catalog.json'))
  const xml = parseDocument(await read('feed.xml'), {xmlMode:true})
  const urls = await read('sitemap.xml')
  const main = await read('index.html')
  const payload=JSON.parse(main.match(/<script id="seed" type="application\/json">(.*?)<\/script>/s)[1])
  assert.equal(schema, 1)
  assert.deepEqual(payload.news, [])
  assert.equal(dom.getElementsByTagName('item',xml).length,items.length)
  assert.equal(new Set(items.map(x=>x.id)).size,items.length)
  const seen = new Set(payload.items.map(x=>x.id))
  for (const item of items) {
    assert.match(item.id,/^[a-z0-9-]+$/)
    assert.ok(seen.has(item.id))
    for (const dir of ['','en/']) {
      const path = dir+'offers/'+item.id+'/'
      const page = await read(path+'index.html')
      assert.ok(urls.includes(path+'</loc>'), path)
      assert.ok(page.includes('rel="canonical"'),path)
      assert.ok(page.includes('hreflang="zh-CN"') && page.includes('hreflang="en"'),path)
    }
  }
  const zip = await readFile(new URL('../docs/Perk-Radar.zip', import.meta.url))
  assert.equal(createHash('sha256').update(zip).digest('hex'),(await read('SHA256SUMS.txt')).split(' ')[0])
})
