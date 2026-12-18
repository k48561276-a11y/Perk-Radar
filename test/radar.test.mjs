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
    assert.ok(x.name[0] && x.name[1] && x.rule[0] && x.rule[1])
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
