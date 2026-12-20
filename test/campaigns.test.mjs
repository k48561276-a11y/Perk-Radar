import { test } from 'node:test'
import assert from 'node:assert/strict'
import { offers, visible, deadlineLabel } from '../catalog.mjs'
import { feed } from '../feed.mjs'
import { update } from '../events.mjs'
import { matchesRegion, rank, terms } from '../discovery.mjs'

const find = (id) => offers.find((item) => item.id === id)

test('campaign windows use the source time zone, including cross-day expiry', () => {
  for (const [id, start, end, display] of [
    ['trae-invite', '2026-11-12T16:00Z', '2026-12-22T13:00Z', '2026-12-22 21:00'],
    ['pixai-christmas', '2026-12-18T03:00Z', '2026-12-31T14:59Z', '2026-12-31 22:59'],
    ['claude-duet-dec', null, '2027-01-09T07:59Z', '2027-01-09 15:59'],
  ]) {
    const x = find(id)
    assert.ok(x, id)
    if (start) {
      const first = Date.parse(start)
      assert.equal(visible([x], first - 1).length, 0)
      assert.deepEqual(visible([x], first), [x])
      assert.equal(Date.parse(terms(x).starts), first)
      assert.deepEqual(rank([x], 'latest', first - 1), [])
      assert.deepEqual(rank([x], 'all', first - 1), [])
    }
    assert.equal(deadlineLabel(x.expires), display)
    const cutoff = Date.parse(end)
    assert.deepEqual(visible([x], cutoff - 1), [x])
    assert.deepEqual(visible([x], cutoff), [])
    assert.deepEqual(rank([x], 'all', cutoff), [])
  }
})

test('TRAE sign-in, invitation and model discounts remain distinct when sharing an entry URL', () => {
  const now = Date.parse('2026-12-20T11:30:00+08:00')
  const rows = ['trae-daily', 'trae-invite', 'trae-offpeak'].map(find)
  assert.ok(rows.every((x) => x && matchesRegion(x, 'CN') && terms(x).developer))
  assert.equal(rows[2].type, 'discount')
  assert.equal(new Set(rows.map((x) => x.source)).size, 3)
  const base = update({}, [], [rows[0]], now)
  const next = update(base, [], rows, now + 1)
  assert.equal(next.notices.length, 2)
  assert.equal(update(next, [], rows, now + 2).notices.length, 0)
  const soon = update(next, [], rows, Date.parse('2026-12-20T21:00:00+08:00'))
  assert.equal(soon.notices.length, 1)
  assert.match(soon.notices[0].title, /邀请/)
})

test('app-only promotions never appear as free API credits', () => {
  const paid = find('claude-duet-dec')
  const free = find('mistral-vibe')
  assert.equal(paid.type, 'paid')
  assert.equal(free.type, 'plan')
  assert.equal(free.expires, null)
  assert.deepEqual(rank([paid, free], 'api', Date.parse('2026-12-20T04:00Z')), [])
})

test('a corrected start time changes the alert and RSS key once', () => {
  const now = Date.parse('2026-12-20T10:00Z')
  const x = { ...find('grok-free'), starts: '2026-12-18T09:00Z' }
  const corrected = { ...x, starts: '2026-12-18T10:00Z' }
  const base = update({}, [], [x], now)
  const next = update(base, [], [corrected], now + 1)
  assert.equal(next.notices.length, 1)
  assert.equal(update(next, [], [corrected], now + 2).notices.length, 0)
  const key = (row) => feed({ items: [row] }, now).match(/<guid[^>]*>(.*?)<\/guid>/)[1]
  assert.notEqual(key(x), key(corrected))
})
