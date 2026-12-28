import { test } from 'node:test'
import assert from 'node:assert/strict'
import { offers, visible, deadlineLabel } from '../catalog.mjs'
import { feed } from '../feed.mjs'
import { update } from '../events.mjs'
import { markets, matchesRegion, rank, terms } from '../discovery.mjs'

const find = (id) => offers.find((item) => item.id === id)

test('SiliconFlow distinguishes manual verification claims from automatic referral credits', () => {
  const offer = find('siliconflow-id')
  assert.equal(offer.url, 'https://cloud.siliconflow.cn/')
  assert.match(offer.rule[0], /手动领取.*邀请券.*1–5 分钟.*自动到账/)
  assert.match(offer.rule[1], /manually.*referral vouchers.*automatically.*1–5 minutes/i)
})

test('campaign windows use the source time zone, including cross-day expiry', () => {
  for (const [id, start, end, display] of [
    ['trae-review', null, '2026-12-27T15:59:59Z', '2026-12-27'],
    ['trae-invite', '2026-11-12T16:00Z', '2026-12-22T13:00Z', '2026-12-22 21:00'],
    ['pixai-christmas', '2026-12-18T03:00Z', '2026-12-31T14:59Z', '2026-12-31 22:59'],
    ['claude-duet-dec', null, '2027-01-09T07:59Z', '2027-01-09 15:59'],
    ['moss-live', null, '2026-12-21T07:00Z', '2026-12-21 15:00'],
    ['storeel-creator', '2026-12-11T08:00Z', '2026-12-26T08:00Z', '2026-12-26 16:00'],
    ['storeel-annual', '2026-12-11T08:00Z', '2026-12-26T08:00Z', '2026-12-26 16:00'],
    ['qiniu-conatus', '2026-10-23T16:00Z', '2026-12-31T15:59Z', '2026-12-31 23:59'],
    ['chromebook-ai-pro', null, '2027-02-01T07:59Z', '2027-02-01 15:59'],
    ['openart-holiday', '2026-12-17T18:00Z', '2027-01-01T07:59Z', '2027-01-01 15:59'],
    ['xfyun-first', '2026-11-16T16:00Z', '2026-12-31T15:59Z', '2026-12-31 23:59'],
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

test('Gemini Agent limits the rollout to adult personal accounts in four markets', () => {
  const agent = find('gemini-agent')
  assert.ok(agent)
  assert.equal(terms(agent).age, 'adult')
  for (const market of ['US', 'CA', 'AU', 'KR']) assert.ok(matchesRegion(agent, market))
  for (const market of ['CN', 'GB', 'unknown']) assert.ok(!matchesRegion(agent, market))
})

test('API access stays separate from paid invitations, public posting tasks and annual sales', () => {
  const api = ['dtmaas-new', 'modelscope-daily', 'nim-prototype'].map(find)
  const other = ['kimi-companion', 'storeel-creator', 'storeel-annual'].map(find)
  assert.ok([...api, ...other].every(Boolean))
  assert.deepEqual(other.map((x) => x.type), ['paid', 'task', 'paid'])
  assert.equal(other[0].expires, null, 'the prize expiry is not an application deadline')
  const during = Date.parse('2026-12-20T01:00Z')
  for (const key of ['api', 'developer']) {
    const results = rank([...api, ...other], key, during)
    assert.deepEqual(new Set(results), new Set(api))
  }
})

test('Chromebook trial markets are selectable and distinct from the Gemini Agent rollout', () => {
  const trial = find('chromebook-ai-pro')
  assert.ok(trial)
  const { age, renewal, regions } = terms(trial)
  assert.equal(age, 'adult')
  assert.equal(renewal, 'auto')
  assert.equal(new Set(regions).size, 38)
  assert.ok(regions.every((region) => markets.includes(region)))
  assert.equal(new Set(markets).size, markets.length)
  for (const region of ['AU', 'US', 'GB', 'BR', 'JP', 'TW']) assert.ok(matchesRegion(trial, region))
  for (const region of ['CN', 'KR', 'unknown']) assert.ok(!matchesRegion(trial, region))
  assert.ok(matchesRegion(find('gemini-agent'), 'KR'))
})

test('developer tools and daily creative tokens stay out of the free API list', () => {
  const api = ['qiniu-conatus', 'stability-welcome', 'assemblyai-trial'].map(find)
  const code = find('freebuff-code')
  const sample = [...api, code, find('leonardo-daily'), find('chromebook-ai-pro')]
  assert.ok(sample.every(Boolean))
  const now = Date.parse('2026-12-20T00:00Z')
  assert.deepEqual(new Set(rank(sample, 'api', now)), new Set(api))
  assert.deepEqual(new Set(rank(sample, 'developer', now)), new Set([...api, code]))
  assert.equal(api[0].type, 'verify')
  assert.equal(terms(api[0]).renewal, null)
  assert.ok(!rank(sample, 'api', Date.parse(api[0].expires)).includes(api[0]))
})

test('free credits stay visible after an annual sale without inheriting its renewal terms', () => {
  const credits = find('openart-free')
  const sale = find('openart-holiday')
  const client = find('autoclaw-new')
  const api = find('moss-live')
  const offer = find('xfyun-first')
  assert.equal(terms(sale).renewal, 'auto')
  assert.equal(terms(credits).renewal, null)
  assert.equal(offer.type, 'paid')
  const now = Date.parse('2026-12-20T05:00Z')
  assert.deepEqual(rank([credits, sale, client, api, offer], 'api', now), [api])
  const cut = Date.parse(sale.expires)
  const both = [credits, sale]
  assert.deepEqual(visible(both, cut), [credits])
  assert.equal((feed({ items: both }, cut - 1).match(/<item>/g) || []).length, 2)
  assert.equal((feed({ items: both }, cut).match(/<item>/g) || []).length, 1)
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

test('international check-ins stay separate from the WorkBuddy China monthly plan', () => {
  const domestic = find('workbuddy-free')
  const daily = find('workbuddy-checkin')
  assert.ok(domestic && daily)
  assert.equal(daily.type, 'task')
  assert.equal(matchesRegion(domestic, 'CN'), true)
  assert.equal(matchesRegion(daily, 'CN'), false)
  assert.notEqual(new URL(domestic.url).hostname, new URL(daily.url).hostname)
  const now = Date.parse('2026-12-20T12:00Z')
  const first = update({}, [], [domestic], now)
  const both = update(first, [], [domestic, daily], now + 1)
  assert.equal(both.notices.length, 1)
  assert.equal(update(both, [], [domestic, daily], now + 2).notices.length, 0)
})

test('US Adobe reward and in-app creator credits are not generic API offers', () => {
  const reward = find('chatgpt-adobe')
  const entries = [reward, ...['workbuddy-checkin', 'jimeng-seedance', 'vidu-creators', 'cube-agent'].map(find)]
  assert.ok(entries.every(Boolean))
  assert.equal(reward.type, 'paid')
  assert.deepEqual(terms(reward).regions, ['US'])
  assert.equal(reward.expires, null) // Both deadlines are relative to individual actions.
  const now = Date.parse('2026-12-20T12:00Z')
  assert.deepEqual(rank(entries, 'api', now), [])
  assert.deepEqual(rank(entries, 'ending', now), [])
  assert.deepEqual(new Set(rank(entries, 'today', now)), new Set(entries))
})

test('coding trials keep student verification, paid upgrades and API balances separate', () => {
  const now = Date.parse('2026-12-20T13:00Z')
  const zed = find('zed-pro-trial')
  const free = find('kiro-free')
  const pro = find('kiro-pro-trial')
  const students = [find('zed-student'), find('kiro-student')]
  const entries = [zed, free, pro, ...students]
  assert.ok(entries.every(Boolean))
  assert.deepEqual(new Set(rank(entries, 'student', now)), new Set(students))
  assert.ok(students.every((x) => terms(x).age === 'adult'))
  assert.deepEqual(entries.filter((x) => terms(x).renewal === 'auto'), [pro])
  assert.deepEqual(rank(entries, 'api', now), [])
  assert.deepEqual(new Set(rank(entries, 'developer', now)), new Set(entries))
  assert.deepEqual(rank(entries, 'ending', now), [])
})

test('Kiro programs have different excluded markets and independent deadlines', () => {
  const referral = find('kiro-referral')
  const startup = find('kiro-startups')
  assert.ok(referral && startup)
  assert.ok(terms(startup).excluded.includes('CN'))
  assert.ok(terms(referral).excluded.includes('AU'))
  assert.ok(!terms(startup).excluded.includes('AU'))
  assert.ok(!matchesRegion(startup, 'unknown'))
  assert.ok(!matchesRegion(referral, 'unknown'))
  const nextYear = Date.parse('2027-01-01T00:00:00+08:00')
  assert.deepEqual(visible([startup, referral], nextYear), [referral])
})

test('Ark MiniMax discount ends separately from the longer personal plan offer', () => {
  const m4 = find('ark-minimax-m4')
  const other = find('ark-personal-discount')
  assert.ok(m4 && other)
  const records = [m4, other]
  const first = Date.parse('2026-12-08T00:00:00+08:00')
  const end = Date.parse('2026-12-21T23:59:59+08:00')
  assert.deepEqual(visible(records, first - 1), [other])
  assert.deepEqual(visible(records, first), records)
  assert.deepEqual(rank(records, 'ending', end - 1), [m4])
  assert.deepEqual(visible(records, end), [other])
  assert.deepEqual(rank(records, 'api', first), [])
  assert.equal(m4.type, 'discount')
})

test('Suno free credits note daily UTC replenishment without inventing a reset hour', () => {
  const suno = find('suno-free')
  assert.ok(suno)
  assert.equal(suno.source, 'https://help.suno.com/en/articles/2418177')
  assert.equal(suno.reviewed, '2026-12-21')
  for (const text of suno.rule) {
    assert.match(text, /UTC/)
    assert.doesNotMatch(text, /00:00|midnight|零点/i)
  }
})
