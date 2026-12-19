import { test } from 'node:test'
import assert from 'node:assert/strict'
import { offers, soon, visible } from '../catalog.mjs'
import { feeds, headlines, freeModels, readSource } from '../sources.mjs'
import { update, snapshot } from '../events.mjs'
import { channels, deliver } from '../notify.mjs'

const now = Date.parse('2026-12-18T16:00:00Z')
const feed = {
  url: 'https://example.com/feed',
  name: 'Test',
  kind: 'rss',
  ok: true,
  lastOK: new Date(now).toISOString(),
}
const doc = (title) =>
  '<rss><channel><item><title>' +
  title +
  '</title><link>https://example.com/gift?utm_source=demo</link></item></channel></rss>'
const gift = headlines(feed, doc('Free trial'))
test('catalog IDs, official URLs and explicit dates', () => {
  assert.equal(new Set(offers.map((x) => x.id)).size, offers.length)
  for (const x of offers) {
    for (const pair of [x.name, x.benefit, x.rule]) {
      assert.ok(pair[0]?.trim() && pair[1]?.trim(), 'Missing translation for ' + x.id)
    }
    for (const url of [x.url, x.source]) assert.equal(new URL(url).protocol, 'https:')
    if (x.expires) assert.ok(Number.isFinite(Date.parse(x.expires)))
  }
})
test('expiry at the boundary and 48 hour reminder', () => {
  const item = { ...offers[0], expires: new Date(now + 48 * 3600_000).toISOString() }
  assert.ok(soon(item, now, 2))
  assert.equal(visible([item], Date.parse(item.expires)).length, 0)
  const state = update({}, [], [item], now)
  assert.equal(state.notices.length, 1)
  assert.equal(update(state, [], [item], now + 1).notices.length, 0)
})
test('default expiry window includes exactly seven days regardless of timezone', () => {
  const boundary = { expires: '2026-12-25T16:00:00.000Z' }
  const offset = { expires: '2026-12-26T00:00:00.000+08:00' }
  const outside = { expires: '2026-12-25T16:00:00.001Z' }

  assert.equal(Date.parse(offset.expires), Date.parse(boundary.expires))
  assert.equal(soon(boundary, now), true)
  assert.equal(soon(offset, now), true)
  assert.equal(soon(outside, now), false)
})
test('offers without deadlines stay visible and expired offers do not', () => {
  const open = { expires: null }
  const expired = { expires: new Date(now).toISOString() }

  assert.deepEqual(visible([open, expired], now), [open])
  assert.equal(soon(open, now), false)
  assert.equal(soon(expired, now), false)
})
test('RSS skips off-site, unsafe URLs and non-offer titles', () => {
  assert.equal(gift[0].url, 'https://example.com/gift')
  for (const target of [
    'https://example.com.attacker.invalid',
    'javascript:alert(0)',
    'http://example.com',
    'https://me@example.com',
  ])
    assert.deepEqual(
      headlines(feed, doc('News') + doc('Free').replace('https://example.com', target)),
      [],
    )
})
test('Atom and multilingual document indexes', () => {
  const atom = '<feed><entry><title>50% off</title><link href="/offer"/></entry></feed>'
  assert.equal(headlines(feed, atom)[0].url, 'https://example.com/offer')
  assert.equal(headlines({ ...feed, kind: 'docs' }, '[免费额度](/gift) [免费额度](/gift)').length, 1)
  assert.equal(headlines({ ...feed, kind: 'news' }, '<a href="/news/perk">Free plan</a>').length, 1)
})
test('free variants require explicit zero pricing', () => {
  const model = { id: 'vendor/demo:free', name: 'Demo', pricing: { prompt: '0', completion: 0 } }
  const data = [
    model,
    { ...model, id: 'premium' },
    ...[
      {},
      { prompt: null, completion: 0 },
      { prompt: '0', completion: '1' },
      { ...model.pricing, request: '2' },
    ].map((pricing) => ({ ...model, pricing })),
  ]
  assert.equal(freeModels(JSON.stringify({ data })).length, 1)
  assert.throws(() => freeModels('{"data":[]}'))
})
test('first successful fetch creates baseline, retries never fabricate new events', async () => {
  const initial = await readSource(feed, null, async () => doc('News'))
  const failed = await readSource(feed, initial, async () => '<html>403</html>')
  assert.equal(failed.ok, false)
  const state = update({}, [failed], [], now)
  const next = update(state, [{ ...feed, items: gift }], [], now + 100)
  assert.equal(next.notices.length, 1)
  assert.equal(next.news.length, 1)
  assert.equal(update(next, [{ ...feed, items: gift }], [], now + 200).notices.length, 0)
  assert.equal(update({}, [{ ...feed, items: gift }], [], now).notices.length, 0)
})
test('failed model sources are not advertised as currently free', () => {
  const state = update({}, [{ ...feeds[0], ok: false, items: [{ id: 'test' }] }], [], now)
  assert.deepEqual(snapshot(state, []).items, [])
})
test('a returning free model alerts once, even with duplicate entries', () => {
  const entry = (id) => ({ id, name: [id], url: 'https://openrouter.ai/' + id })
  const a = entry('a:free')
  const b = entry('b:free')
  const tick = (state, items) =>
    update(state, [{ ...feeds[0], ok: true, lastOK: feed.lastOK, items }], [], now)
  const initial = tick({}, [a, b])
  assert.equal(initial.notices.length, 0)
  const reduced = tick(initial, [a])
  assert.equal(reduced.notices.length, 0)
  const restored = tick(reduced, [a, b, b])
  assert.equal(restored.notices.length, 1)
  assert.match(restored.notices[0].title, /重新上架/)
  assert.equal(restored.notices[0].url, b.url)
  assert.equal(tick(restored, [a, b]).notices.length, 0)
  const fresh = tick(restored, [a, b, entry('c:free')])
  assert.equal(fresh.notices.length, 1)
  assert.match(fresh.notices[0].title, /新增免费模型/)
})
test('fetch failure followed by recovery is not a model relisting', async () => {
  const raw = JSON.stringify({
    data: [{ id: 'demo/a:free', pricing: { prompt: '0', completion: '0' } }],
  })
  const first = await readSource(feeds[0], null, async () => raw)
  const failed = await readSource(feeds[0], first, async () => 'bad json')
  const recovered = await readSource(feeds[0], failed, async () => raw)
  assert.ok(first.ok && !failed.ok && recovered.ok)
  const lost = update(update({}, [first], [], now), [failed], [], now + 1)
  assert.equal(update(lost, [recovered], [], now + 2).notices.length, 0)
})
test('no default outbound messages, successful delivery does not repeat', async () => {
  assert.deepEqual(channels({}), {})
  const queue = { mail: gift.slice(), wecom: gift.slice() }
  let calls = 0
  await deliver(
    queue,
    {
      mail: async () => {
        calls++
      },
    },
    async () => {},
  )
  await deliver(
    queue,
    {
      mail: async () => {
        calls++
      },
    },
    async () => {},
  )
  assert.equal(calls, 1)
  assert.equal(queue.wecom.length, 1)
})
test('malformed and duplicate catalog rows do not break a valid model listing', () => {
  const id = 'vendor/alpha:free'
  const pricing = { prompt: 0, completion: 0 }
  const data = [null, { id: 42, pricing }, { id, pricing, name: {} }, { id, pricing }]
  const models = freeModels(JSON.stringify({ data }))
  assert.equal(models.length, 1)
  assert.deepEqual(models[0].name, [id, id])
  assert.equal(models[0].url, 'https://openrouter.ai/' + id)
})
test('a long UTF-8 notice cannot block the next alert or lose its link', async () => {
  const url = 'https://example.org/claim'
  const queue = { mail: [{ title: '免费模型🚀'.repeat(210), url }, ...gift] }
  const sent = []
  await deliver(queue, { mail: async (text) => sent.push(text) }, async () => {})
  assert.equal(queue.mail.length, 0)
  assert.ok(sent.every((text) => Buffer.byteLength(text) <= 1900 && !text.includes('�')))
  assert.ok(sent.join('').includes(url))
  assert.ok(sent.join('').includes(gift[0].url))
})
test('failed delivery retained until retry', async () => {
  const queue = { mail: gift.slice() }
  await deliver(
    queue,
    {
      mail: async () => {
        throw Error()
      },
    },
    async () => {},
  )
  assert.equal(queue.mail.length, 1)
  await deliver(queue, { mail: async () => {} }, async () => {})
  assert.equal(queue.mail.length, 0)
})
