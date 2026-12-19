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

test('winter offers close at the stated local time across the new year', () => {
  const dates = [
    ['tokenplan-dec', '2026-12-31T12:00:00+08:00', '2026-12-31 12:00'],
    ['skydive-holiday', '2027-01-02T10:00:00-08:00', '2027-01-03 02:00'],
    ['vercel-holiday', '2027-01-03T23:59:00-08:00', '2027-01-04 15:59'],
  ]
  for (const [id, cutoff, display] of dates) {
    const item = catalog.offers.find(x => x.id === id)
    const end = Date.parse(cutoff)
    assert.equal(catalog.deadlineLabel(item.expires), display, id)
    assert.deepEqual(catalog.visible([item], end - 1), [item], id)
    assert.deepEqual(catalog.visible([item], end), [], id)
  }
})

test('the end of a daily challenge does not expire separate sign-up rewards', () => {
  const rewards = catalog.offers.filter(x => x.id.startsWith('raccoon-'))
  const after = Date.parse('2027-01-11T00:00:00+08:00')
  assert.equal(catalog.visible(rewards, after - 2000).length, 2)
  assert.deepEqual(catalog.visible(rewards, after).map(x => x.id), ['raccoon-new'])
})
