import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readSource, feeds, scanSources, requestText, freeModels } from '../sources.mjs'
import { update } from '../events.mjs'
import { channels } from '../notify.mjs'

const xml = '<rss><item><title>Free API</title><link>https://openai.com/news/api</link></item></rss>'
const feed = feeds[1]
test('retry transient reads, cache validators and reuse 304 without announcing everything', async () => {
  const statuses = [503, 200, 304],
    waits = []
  const request = async (url, init) => {
    const status = statuses.shift()
    if (status === 304) assert.equal(init.headers['If-None-Match'], '"v1"')
    return new Response(status === 200 ? xml : null, { status, headers: { etag: '"v1"' } })
  }
  const load = (url, prev) => requestText(url, prev, { request, pause: async (ms) => waits.push(ms) })
  const a = await readSource(feed, null, load)
  assert.equal(a.ok, true)
  const b = await readSource(feed, a, load)
  assert.ok(b.ok && b.cached)
  assert.deepEqual(b.items, a.items)
  assert.equal(waits.length, 1)
  assert.deepEqual(update(update({}, [a], []), [b], []).notices, [])
  assert.equal((await readSource(feed, null, async () => ({ cached: true }))).ok, false)
})
function interrupted() {
  return new Response(new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('incomplete body'))
    },
    pull(controller) {
      controller.error(new Error('connection closed, private details'))
    },
  }))
}

test('a stream interrupted after headers retries with an empty buffer and the same attempt budget', async () => {
  const responses = [new Response(null, { status: 503 }), interrupted(), new Response(xml)]
  const waits = []
  const page = await requestText(feed.url, null, {
    request: async () => responses.shift(),
    pause: async (ms) => waits.push(ms),
  })
  assert.equal(page.raw, xml)
  assert.deepEqual(waits, [800, 1600])
})

test('exhausted stream retries retain the last good catalog and do not retry oversized bodies', async () => {
  const before = await readSource(feed, null, async () => xml)
  for (const [make, expected, reason] of [
    [interrupted, 3, 'Network unavailable'],
    [() => new Response(new Uint8Array(5000001)), 1, 'Response too large'],
  ]) {
    let attempts = 0
    const next = await readSource(feed, before, (url, prev) => requestText(url, prev, {
      request: async () => {
        attempts++
        return make()
      },
      pause: async () => {},
    }))
    assert.equal(attempts, expected)
    assert.equal(next.ok, false)
    assert.equal(next.reason, reason)
    assert.deepEqual(next.items, before.items)
    assert.equal(next.lastOK, before.lastOK)
    assert.ok(!JSON.stringify(next).includes('private details'))
  }
})

test('respect rate limits and isolate adapter failures without storing secrets', async () => {
  let calls = 0
  const row = await readSource(feed, null, (url, prev) =>
    requestText(url, prev, {
      request: async () => {
        calls++
        return new Response(null, { status: 429, headers: { 'Retry-After': '7200' } })
      },
    }),
  )
  assert.ok(!row.ok && row.retryAt > Date.now())
  await scanSources([feed], [row], {
    load: async () => {
      calls++
    },
  })
  assert.equal(calls, 1)
  const f = {
    ...feed,
    parse: () => {
      throw Error('private query token')
    },
  }
  const [bad, good] = await scanSources([f, feeds[2]], [], {
    load: async (url) => xml.replace('openai.com', new URL(url).hostname),
  })
  assert.ok(!bad.ok && good.ok)
  assert.ok(!JSON.stringify(bad).includes('token'))
})
test('explicit model capacity changes alert once, absent fields never imply a quota', () => {
  const list = (n) =>
    freeModels(
      JSON.stringify({
        data: [{ id: 'lab/unit:free', context_length: n, pricing: { prompt: '0', completion: '0' } }],
      }),
    )
  const catalog = (n) => [{ ...feeds[0], items: list(n), ok: true, lastOK: '2026-12-19' }]
  const a = update({}, catalog(1024), [])
  const b = update(a, catalog(2048), [])
  assert.equal(b.notices.length, 1)
  assert.match(b.notices[0].title, /1024.*2048/)
  assert.equal(update(b, catalog(2048), []).notices.length, 0)
  assert.equal(update(a, catalog(undefined), []).notices.length, 0)
})
test('JSON webhook requires HTTPS and opt in. Do not follow redirects', async () => {
  let hit
  const request = async (url, init) => {
    hit = init
    return new Response(null, { status: 204 })
  }
  await assert.rejects(channels({ RADAR_WEBHOOK: 'http://localhost/test' }, request).webhook('body'))
  assert.equal(hit, undefined)
  await channels({ RADAR_WEBHOOK: 'https://example.com/alerts' }, request).webhook('body')
  assert.equal(hit.redirect, 'error')
  assert.deepEqual(JSON.parse(hit.body), { text: 'body' })
})

test('provider-reported API prompt limits are distinct from context length', () => {
  const row = (cap) => [
    {
      ...feeds[0],
      ok: true,
      lastOK: '2026-12-19',
      items: freeModels(
        JSON.stringify({
          data: [
            {
              id: 'lab/unit:free',
              per_request_limits: { prompt_tokens: cap },
              pricing: { prompt: 0, completion: 0 },
            },
          ],
        }),
      ),
    },
  ]
  const a = update({}, row(150), [])
  const b = update(a, row(75), [])
  assert.equal(b.notices.length, 1)
  assert.match(b.notices[0].title, /API.*150.*75/)
  assert.equal(update(b, row(75), []).notices.length, 0)
})
