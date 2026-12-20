import { soon, visible } from './catalog.mjs'
import { createHash } from 'node:crypto'

// Compare with the most recent version, so a rollback is a real change too.
function offerDigest({ name, benefit, type, expires, url, source, rule, starts }) {
  const terms = [name, benefit, type, expires, url, source, rule]
  // Preserve existing hashes when no start time was supplied.
  if (starts) terms.push(starts)
  return createHash('sha256').update(JSON.stringify(terms)).digest('hex')
}

export function update(prev, feeds, offers, now = Date.now()) {
  const stamp = new Date(now).toISOString()
  const seen = new Set(prev.seen)
  const previous = new Map(Object.entries(prev.offerDigests ?? {}))
  // v1.0.0 recorded only id:review-date. Seed known rows without a burst on upgrade.
  if (!prev.offerDigests) {
    for (const key of seen) {
      const legacy = /^(.+):\d{4}-\d{2}-\d{2}$/.exec(key)
      if (legacy) {
        previous.set(legacy[1], null)
        seen.delete(key)
      }
    }
  }
  const digests = new Map()
  const notices = []
  const discovered = []
  function record(id, title, url, silent = false) {
    if (seen.has(id)) return false
    seen.add(id)
    if (!silent) notices.push({ id, title, url, at: stamp })
    return true
  }
  // A new listing or changed offer can carry its first deadline warning in the same alert.
  function deadline(item, summary, combined) {
    return (
      soon(item, now, 2) &&
      record('ends:' + item.id + ':' + item.expires, '48 小时内截止 · ' + summary, item.url, combined)
    )
  }
  for (const item of visible(offers, now)) {
    const digest = offerDigest(item)
    const old = previous.get(item.id)
    digests.set(item.id, digest)
    const changed = Boolean(prev.at && old !== null && digest !== old)
    const summary = item.name[0] + ' ' + item.benefit[0]
    const reminder = deadline(item, summary, changed)
    if (changed) {
      notices.push({
        id: 'offer:' + item.id + ':' + digest,
        title: (reminder ? '福利更新 · 48 小时内截止 · ' : '福利更新 · ') + summary,
        url: item.url,
        at: stamp,
      })
    }
  }
  for (const feed of feeds.filter((x) => x.ok)) {
    const previous = prev.feeds?.find((x) => x.url === feed.url)
    const baseline = !previous?.lastOK
    // A failed read retains the last successful list. An outage is not a delisting.
    const model = feed.kind === 'models'
    const listed = model && !baseline ? new Set(previous.items.map((x) => x.id)) : null
    for (const item of model ? visible(feed.items, now) : feed.items) {
      const ending = model && deadline(item, item.name[0], listed && !listed.has(item.id))
      const suffix = ending ? ' · 48 小时内截止' : ''
      if (listed) {
        if (listed.has(item.id)) {
          const prior = previous.items.find((x) => x.id === item.id)
          if (prior?.promptCap && item.promptCap && prior.promptCap !== item.promptCap)
            notices.push({
              id: 'api-limit:' + item.id + ':' + item.promptCap,
              at: stamp,
              url: item.url,
              title:
                'API 单次输入上限变化 · ' + item.name[0] + ' · ' + prior.promptCap + ' → ' + item.promptCap,
            })
          const before = prior?.context
          if (before && item.context && before !== item.context) {
            notices.push({
              id: 'context:' + item.id + ':' + item.context,
              at: stamp,
              url: item.url,
              title: '模型上下文变化 · ' + item.name[0] + ' · ' + before + ' → ' + item.context,
            })
          }
          continue
        }
        listed.add(item.id)
        if (seen.has(item.id)) {
          const title = '免费模型重新上架 · ' + item.name[0] + suffix
          notices.push({ id: item.id, title, url: item.url, at: stamp })
          continue
        }
      }
      const title = model
        ? '新增免费模型 · ' + item.name[0] + suffix
        : '公告待核实 · ' + feed.name + ' · ' + item.title
      if (record(item.id, title, item.url, baseline) && !baseline && !model)
        discovered.push({ ...item, at: stamp })
    }
  }
  return {
    at: stamp,
    feeds,
    seen: [...seen],
    offerDigests: Object.fromEntries(digests),
    notices,
    timeline: [...notices, ...(prev.timeline || [])]
      .filter((x) => now - Date.parse(x.at) < 14 * 86400000)
      .slice(0, 150),
    news: [...discovered, ...(prev.news || [])]
      .filter((x) => now - Date.parse(x.at) < 14 * 86400000)
      .slice(0, 60),
  }
}

export function snapshot(state, offers) {
  const models = state.feeds.flatMap((x) => (x.kind === 'models' && x.ok ? x.items : []))
  return {
    at: state.at,
    items: [...offers, ...models],
    news: state.news,
    sources: state.feeds.map(({ name, url, ok, lastOK, items, reason }) => ({
      name,
      url,
      ok,
      lastOK,
      count: items.length,
      ...(reason ? { reason } : {}),
    })),
  }
}
