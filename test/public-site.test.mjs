import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import worker from '../site/worker.mjs'
import { head, initialPage, origin } from '../site/preview.mjs'
import { offers, visible } from '../catalog.mjs'

function bucket() {
  let data, version = 0
  return {
    get: async () => data && ({ httpEtag: '"' + version + '"', json: async () => JSON.parse(data) }),
    async put(key, next, { onlyIf }) {
      assert.equal(key, 'daily-totals-v1.json')
      if (!data) assert.equal(onlyIf.get('If-None-Match'), '*')
      if (data && onlyIf.get('If-Match') !== '"' + version + '"') return null
      data = next
      return ++version
    },
  }
}

test('public catalog is readable without scripts and escapes titles', () => {
  const list = visible(offers)
  const html = initialPage(list)
  assert.equal((html.match(/<li>/g) ?? []).length, list.length)
  assert.ok(head().includes('rel="canonical" href="' + origin + '/"'))
  assert.ok(head().includes('application/ld+json'))
  assert.ok(!initialPage([{ ...list[0], name: ['<script>'] }]).includes('<script>'))
})

test('the script-free catalog preserves Beijing cutoff times and date rollovers', () => {
  const row = offers[0]
  const render = expires => initialPage([{ ...row, expires }])
  assert.match(render('2026-12-21T10:00:00Z'), /2026-12-21 18:00/)
  assert.match(render('2026-12-31T23:59:00-08:00'), /2027-01-01 15:59/)
  assert.match(render('2026-12-31T23:59:59+08:00'), /2026-12-31 <a /)
  assert.doesNotMatch(render(null), /北京时间/)
})

test('GitHub Pages discovery files use the repository path and link both catalogs', async () => {
  const root = 'https://k48561276-a11y.github.io/Perk-Radar/'
  const sitemap = await readFile(new URL('../docs/sitemap.xml', import.meta.url), 'utf8')
  assert.ok(sitemap.includes('<loc>' + root + '</loc>'))
  assert.match(sitemap, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/)
  const index = await readFile(new URL('../docs/llms.txt', import.meta.url), 'utf8')
  assert.ok(index.startsWith('# Perk Radar'))
  assert.ok(index.includes('](' + root + ')'))
  for (const file of ['offers.md', 'offers-en.md']) assert.ok(index.includes('](' + root + file + ')'))
})

test('discovery files point at the canonical site only', async () => {
  for (const path of ['/robots.txt', '/sitemap.xml']) {
    const result = await worker.fetch(new Request(origin + path), {})
    assert.equal(result.status, 200)
    assert.ok((await result.text()).includes(origin + '/'))
  }
  assert.equal((await worker.fetch(new Request(origin + '/unknown'), {})).status, 404)
})

test('count only local, bodyless events, respect privacy and retry concurrent increments', async () => {
  const env = { BUCKET: bucket() }
  const send = (kind, extra = {}, body) => worker.fetch(new Request(origin + '/metrics/' + kind, {
    method: 'POST', headers: { origin, 'sec-fetch-site': 'same-origin', ...extra }, body,
  }), env)
  const read = async () => (await worker.fetch(new Request(origin + '/stats.json'), env)).json()
  assert.equal((await send('view', { origin: 'https://example.org' })).status, 403)
  assert.equal((await send('view', {}, 'payload')).status, 403)
  assert.equal((await send('invalid')).status, 405)
  await send('trial', { dnt: '1' })
  await send('view', { 'sec-gpc': '1' })
  assert.deepEqual((await read()).daily, {})
  const results = await Promise.all([send('view'), send('trial'), send('view')])
  assert.ok(results.every(r => r.status === 204))
  const { daily } = await read()
  assert.deepEqual(Object.values(daily), [{ view: 2, trial: 1 }])
})

test('a missing metrics binding reports unavailable, without invented totals', async () => {
  const result = await worker.fetch(new Request(origin + '/stats.json'), {})
  assert.equal(result.status, 503)
})
