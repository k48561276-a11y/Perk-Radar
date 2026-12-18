import { test } from 'node:test'
import assert from 'node:assert/strict'
import { feeds, freeModels, readSource } from '../sources.mjs'
import { snapshot, update } from '../events.mjs'

const endpoint = 'https://openrouter.ai/api/v1/models?output_modalities=decisions'
const decisions = feeds.find(feed => feed.url === endpoint)
const chat = feeds.find(feed => feed.name === 'OpenRouter')
const zero = { prompt: '0', completion: '0' }
const row = (id, pricing = zero, output = ['decisions']) => ({
  id, name: id, pricing, architecture: { output_modalities: output },
})
const data = (...data) => JSON.stringify({ data })
const judge = row('vendor/judge:free')
const writer = row('vendor/writer:free', zero, ['text'])

test('the Decisions catalog requires its modality, explicit free ID and zero prices', () => {
  assert.equal(decisions?.kind, 'models')
  const raw = data(
    judge, judge, writer, { id: 'vendor/unknown:free', pricing: zero },
    row('vendor/route:free', zero, 'decisions'),
    row('vendor/paid:free', { ...zero, request: '0.001' }),
    row('vendor/unsafe:free', { ...zero, completion: '1e-900' }),
    row('vendor/plain'), row('~vendor/alias:free'),
  )
  const result = freeModels(raw, decisions)
  assert.equal(result.length, 1)
  assert.equal(result[0].url, 'https://openrouter.ai/vendor/judge:free')
  assert.equal(result[0].source, endpoint)
  assert.ok(result[0].rule.every(text => text.includes('Decisions API') && text.includes(judge.id)))
})

test('the same decision model in two catalogs appears once and only alerts once', async () => {
  assert.ok(decisions)
  const fetch = (feed, rows, prev) => readSource(feed, prev, async () => data(...rows))
  const first = await fetch(chat, [writer, judge])
  const second = await fetch(decisions, [judge])
  const baseline = update({}, [first, second], [])
  assert.deepEqual(snapshot(baseline, []).items.map(x => x.id), ['model:vendor/writer:free', 'model:vendor/judge:free'])
  assert.equal(baseline.notices.length, 0)
  const added = row('vendor/scorer:free')
  const changed = update(baseline, [
    await fetch(chat, [writer, judge, added], first),
    await fetch(decisions, [judge, added], second),
  ], [])
  assert.deepEqual(changed.notices.map(n => n.id), ['model:vendor/scorer:free'])
  const outage = await fetch(decisions, [writer], changed.feeds[1])
  assert.equal(outage.ok, false)
  const offline = update(changed, [first, outage], [])
  assert.deepEqual(snapshot(offline, []).items, first.items)
  const recovered = await fetch(decisions, [judge, added], outage)
  assert.deepEqual(update(offline, [first, recovered], []).notices, [])
})
