import { test } from 'node:test'
import assert from 'node:assert/strict'
import { feeds, readSource } from '../sources.mjs'
import { update } from '../events.mjs'
import { visible } from '../catalog.mjs'

const gateway = feeds.find(feed => feed.url === 'https://ai-gateway.vercel.sh/v1/models')
const price = { input: '0', output: '0' }
const row = (id, pricing = price) => ({ id, type: 'language', pricing, name: 'Example' })
const score = { ...row('langchain/raven-1', { ...price, request: '0' }), type: 'evaluation' }
const text = row('vendor/example')
const read = (data, previous) =>
  readSource(gateway, previous, async () => JSON.stringify({ data }))

test('Vercel requires zero prices, valid model paths and a supported modality', async () => {
  assert.equal(gateway?.kind, 'models')
  const result = await read([
    score, text, text, null, row('a/..'), row('unknown'), row('a/b?ref=code'),
    row('vendor/free', { ...price, request: '0.005' }),
    row('vendor/add-on', { ...price, web_search: '1' }),
    row('vendor/paid', { ...price, output: '1e-999' }),
    row('vendor/missing', { input: 0 }),
    { ...text, id: 'vendor/video', type: 'video' },
  ])
  assert.equal(result.ok, true)
  assert.deepEqual(result.items.map(x => x.id), ['vercel:langchain/raven-1', 'vercel:vendor/example'])
  assert.equal(result.items[0].url, 'https://vercel.com/ai-gateway/models/langchain/raven-1')
  assert.equal(result.items[0].expires, '2026-12-31T23:59:59+08:00')
  assert.equal(result.items[1].source, gateway.url)
  assert.ok(result.items[1].rule.every(s => s.includes('vendor/example')))
  assert.match(result.items[1].rule[1], /retain/)
})

test('a time-limited Gateway route alerts once, then expires even in an offline snapshot', async () => {
  assert.ok(gateway)
  const initial = await read([text])
  const listed = await read([text, score], initial)
  const end = Date.parse(listed.items[1].expires)
  const baseline = update({}, [initial], [], end - 3 * 86400000)
  const added = update(baseline, [listed], [], end - 3600000)
  assert.equal(added.notices.length, 1)
  assert.match(added.notices[0].title, /48 小时内截止/)
  assert.deepEqual(update(added, [listed], [], end - 1).notices, [])
  assert.deepEqual(visible(listed.items, end), initial.items)
  assert.deepEqual(update(baseline, [listed], [], end).notices, [])
  const before = update({}, [listed], [], end - 3 * 86400000)
  const due = update(before, [listed], [], end - 3600000)
  assert.equal(due.notices.length, 1)
  assert.match(due.notices[0].title, /48 小时内截止/)
})
