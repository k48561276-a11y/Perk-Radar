import { test } from 'node:test'
import assert from 'node:assert/strict'
import { feeds, freeModels, readSource } from '../sources.mjs'
import { update, snapshot } from '../events.mjs'

const kilo = feeds.find((feed) => feed.name === 'Kilo Gateway')
const router = feeds.find((feed) => feed.name === 'OpenRouter')
const free = { prompt: '0', completion: 0, request: '0.00' }
const row = (id, pricing = free) => ({ id, name: 'Test', pricing })
const read = (feed, data, previous) =>
  readSource(feed, previous, async () => JSON.stringify({ data }))
const model = row('example/chat:free')
const solar = row('upstage/solar-mini-4-5-free')

test('Kilo requires a free variant and zero text and request prices', async () => {
  assert.ok(kilo)
  const result = await read(kilo, [
    model, solar, solar, row('kilo-auto/free'), row('vendor/unmarked'),
    row('upstage/solar-mini-4-5', { ...free, prompt: '0.0000001' }),
    row('vendor/paid-free', { ...free, request: '0.1' }),
    row('vendor/not-free', { ...free, completion: 1 }),
    row('vendor/unknown:free', { prompt: '0' }),
    row('vendor/invalid:free', { ...free, prompt: false }),
    row('vendor/bad:free', { ...free, prompt: '1e-999' }),
    row('vendor/../other:free'), row('~vendor/alias:free'), null,
  ])
  assert.equal(result.ok, true)
  assert.deepEqual(result.items.map((x) => x.id), [
    'kilo:example/chat:free', 'kilo:upstage/solar-mini-4-5-free', 'kilo:kilo-auto/free',
  ])
  const offer = result.items[1]
  assert.ok(offer.rule.every((text) => text.includes(solar.id)))
  assert.equal(offer.source, kilo.url)
  assert.equal(new URL(offer.url).hostname, 'kilo.ai')
  assert.equal(freeModels(JSON.stringify({ data: [model, solar] })).length, 1)
})

test('two providers can list the same model independently through a failed scan', async () => {
  assert.ok(kilo)
  const first = await read(router, [model])
  const second = await read(kilo, [model])
  let state = update({}, [first, second], [])
  assert.equal(state.notices.length, 0)
  assert.deepEqual(snapshot(state, []).items.map(x => x.id), ['model:example/chat:free', 'kilo:example/chat:free'])
  const failed = await read(kilo, [], second)
  assert.equal(failed.ok, false)
  state = update(state, [first, failed], [])
  assert.deepEqual(snapshot(state, []).items, first.items)
  state = update(state, [first, await read(kilo, [model, solar], failed)], [])
  assert.deepEqual(state.notices.map(x => x.id), ['kilo:upstage/solar-mini-4-5-free'])
  state = update(state, [first, await read(kilo, [model])], [])
  state = update(state, [first, await read(kilo, [model, solar])], [])
  assert.equal(state.notices.length, 1)
  assert.match(state.notices[0].title, /重新上架.*Kilo/)
})
