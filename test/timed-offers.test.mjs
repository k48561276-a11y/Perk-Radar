import test from 'node:test'
import assert from 'node:assert/strict'
import * as catalog from '../catalog.mjs'
import { update } from '../events.mjs'

test('a GMT cutoff hides the offer at the exact minute, not the end of the day', () => {
  const item = catalog.offers.find(x => x.id === 'synthesia-holiday')
  const end = Date.parse('2026-12-21T10:00:00Z')
  assert.ok(item)
  assert.equal(Date.parse(item.expires), end)
  assert.equal(catalog.visible([item], end - 1).length, 1)
  assert.equal(catalog.visible([item], end).length, 0)
  const first = update({}, [], [item], end - 48 * 3600000 - 1)
  assert.equal(first.notices.length, 0)
  const due = update(first, [], [item], end - 48 * 3600000)
  assert.equal(due.notices.length, 1)
  assert.equal(update(due, [], [item], end - 1).notices.length, 0)
})

test('display deadlines in Beijing time, including the date after a Pacific cutoff', () => {
  assert.equal(catalog.deadlineLabel('2026-12-31T16:00:00-08:00'), '2027-01-01 08:00')
  assert.equal(catalog.deadlineLabel('2026-12-21T10:00:00Z'), '2026-12-21 18:00')
  assert.equal(catalog.deadlineLabel('2026-12-29T23:59:59+08:00'), '2026-12-29')
})

test('timed offers preserve the UTC day reset and the end of US Pacific billing', () => {
  const deadlines = new Map(catalog.offers.map(x => [x.id, x.expires]))
  assert.equal(Date.parse(deadlines.get('tokenwatt-qwen')), Date.parse('2027-01-06T00:00:00Z'))
  assert.equal(Date.parse(deadlines.get('copilot-adaptive')), Date.parse('2027-01-01T00:00:00-08:00'))
  assert.equal(deadlines.get('coderouter-trial'), null)
})
