import { test } from 'node:test'
import assert from 'node:assert/strict'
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
