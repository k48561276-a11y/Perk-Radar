import { soon, visible } from './catalog.mjs'

export function update(prev, feeds, offers, now = Date.now()) {
  const stamp = new Date(now).toISOString()
  const seen = new Set(prev.seen)
  const notices = []
  const discovered = []
  function record(id, title, url, baseline = false) {
    if (seen.has(id)) return false
    seen.add(id)
    if (!baseline) notices.push({ id, title, url, at: stamp })
    return true
  }
  for (const item of visible(offers, now)) {
    const code = item.id + ':' + item.reviewed
    record(code, '福利更新 · ' + item.name[0] + ' ' + item.benefit[0], item.url, !prev.at)
    if (soon(item, now, 2))
      record(
        'ends:' + item.id + ':' + item.expires,
        '48 小时内截止 · ' + item.name[0] + ' ' + item.benefit[0],
        item.url,
      )
  }
  for (const feed of feeds.filter((x) => x.ok)) {
    const baseline = !prev.feeds?.some((x) => x.url === feed.url && x.lastOK)
    for (const item of feed.items) {
      const model = feed.kind === 'models'
      const title = model
        ? '新增免费模型 · ' + item.name[0]
        : '公告待核实 · ' + feed.name + ' · ' + item.title
      if (record(item.id, title, item.url, baseline) && !baseline && !model)
        discovered.push({ ...item, at: stamp })
    }
  }
  return {
    at: stamp,
    feeds,
    seen: [...seen],
    notices,
    news: [...discovered, ...(prev.news || [])]
      .filter((x) => now - Date.parse(x.at) < 14 * 86400000)
      .slice(0, 60),
  }
}

export function snapshot(state, offers) {
  const models = state.feeds.find((x) => x.kind === 'models' && x.ok)?.items || []
  return {
    at: state.at,
    items: [...offers, ...models],
    news: state.news,
    sources: state.feeds.map(({ items, ...rest }) => ({ ...rest, count: items.length })),
  }
}
