import { parseDocument, DomUtils as dom } from 'htmlparser2'

const decisionsUrl = 'https://openrouter.ai/api/v1/models?output_modalities=decisions'
const gatewayUrl = 'https://ai-gateway.vercel.sh/v1/models'

export const feeds = [
  ['OpenRouter', 'https://openrouter.ai/api/v1/models', 'models'],
  ['OpenAI', 'https://openai.com/news/rss.xml', 'rss'],
  ['Google Gemini', 'https://blog.google/products/gemini/rss/', 'rss'],
  ['GitHub Copilot', 'https://blog.github.com/changelog/feed/', 'rss'],
  ['Vercel', 'https://vercel.com/atom', 'rss'],
  ['Anthropic', 'https://www.anthropic.com/news', 'news'],
  ['Qoder', 'https://docs.qoder.com/llms.txt', 'docs'],
  ['Qwen Work', 'https://docs.qwenwork.cn/llms.txt', 'docs'],
  ['Kilo Gateway', 'https://kilo.ai/api/gateway/models', 'models'],
  ['OpenRouter Decisions', decisionsUrl, 'models'],
  ['Vercel AI Gateway', gatewayUrl, 'models'],
].map(([name, url, kind]) => ({ name, url, kind }))

const key =
  /免费|限免|折扣|优惠|赠送|加赠|积分|会员|特惠|福利|试用|赠礼|\b(free|discounts?|promo(?:tion)?s?|grants?|credits?|trials?|giveaways?|off(?:er)?s?|coupons?)\b|% off/i
const strip = (s) => s.replace(/\s+/g, ' ').trim()
function official(link, base) {
  try {
    const url = new URL(link, base)
    const host = new URL(base).hostname.replace(/^www\./, '')
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.port ||
      !(url.hostname === host || url.hostname.endsWith('.' + host))
    )
      return
    url.hash = ''
    for (const k of [...url.searchParams.keys()]) if (k.startsWith('utm_')) url.searchParams.delete(k)
    return url.href
  } catch {
    return
  }
}

// Do not round a tiny nonzero price string down to zero.
const zero = (v) => v === 0 || (typeof v === 'string' && /^0(?:\.0+)?(?:e[+-]?\d+)?$/i.test(v.trim()))

function gatewayModels(rows) {
  const result = new Map()
  for (const row of rows) {
    const { id, name, pricing, type } = row || {}
    if (typeof id !== 'string' || id.length > 300 || !/^[\w-][\w.-]*\/[\w-][\w.-]*$/.test(id)) continue
    if (id.includes('..') || !['language', 'evaluation'].includes(type)) continue
    // Gateway IDs need not end in :free. Exclude requests with any additional listed fee.
    if (!zero(pricing?.input) || !zero(pricing?.output) || !Object.values(pricing).every(zero)) continue
    const label = 'Vercel · ' + ((typeof name === 'string' && strip(name)) || id)
    const raven = id === 'langchain/raven-1'
    result.set(id, {
      id: 'vercel:' + id,
      name: [label, label],
      url: 'https://vercel.com/ai-gateway/models/' + id,
      source: raven
        ? 'https://vercel.com/changelog/raven-1-now-available-on-ai-gateway-for-free'
        : gatewayUrl,
      ...(raven ? { expires: '2026-12-31T23:59:59+08:00' } : {}),
      type: 'free',
      benefit:
        type === 'evaluation'
          ? ['免费评估与分类', 'Free evaluations and classification']
          : ['基础调用免费 · 请核对用途', 'Free base usage · check capabilities'],
      rule: [
        '在 Vercel AI Gateway 核对 ' +
          id +
          ' 的价格和功能。供应商可能保留输入输出或用于训练，切勿发送敏感信息。额外功能可能收费。',
        'Check rates and capabilities for ' +
          id +
          ' on Vercel AI Gateway. Providers may retain inputs and outputs or use them for training. Avoid sensitive data. Add-ons may cost extra.',
      ],
    })
  }
  if (!result.size) throw Error('No free variants found')
  return [...result.values()]
}

export function freeModels(raw, feed = feeds[0]) {
  const { data } = JSON.parse(raw)
  if (!Array.isArray(data) || !data.length) throw Error('No catalog')
  if (feed.url === gatewayUrl) return gatewayModels(data)
  const kilo = feed.name === 'Kilo Gateway'
  const decisions = feed.url === decisionsUrl
  const unique = new Map()
  for (const row of data) {
    const { id, name, pricing: p } = row || {}
    if (typeof id !== 'string' || id.length > 300) continue
    // Route judgments through their own catalog even if they also appear in the default list.
    const outputs = row.architecture?.output_modalities
    const judgment = Array.isArray(outputs) && outputs.includes('decisions')
    if (!kilo && decisions !== judgment) continue
    const standard = /^[\w.-]+(?:\/[\w.-]+)*:free$/.test(id)
    const alternate = kilo && (id === 'kilo-auto/free' || /^[\w.-]+\/[\w.-]+-free$/.test(id))
    if (!standard && !alternate) continue
    if (id.includes('..') || !zero(p?.prompt) || !zero(p?.completion)) continue
    if (p.request != null && !zero(p.request)) continue
    if (!unique.has(id))
      unique.set(id, {
        id,
        promptCap:
          Number.isSafeInteger(row.per_request_limits?.prompt_tokens) &&
          row.per_request_limits.prompt_tokens > 0
            ? row.per_request_limits.prompt_tokens
            : undefined,
        context:
          Number.isSafeInteger(row.context_length) && row.context_length > 0 ? row.context_length : undefined,
        name: typeof name === 'string' ? strip(name) : id,
      })
  }
  const result = [...unique.values()]
  if (!result.length) throw Error('No free variants found')
  if (kilo)
    return result.map(({ name, id, context, promptCap }) => ({
      ...(promptCap ? { promptCap } : {}),
      ...(context ? { context } : {}),
      id: 'kilo:' + id,
      name: ['Kilo · ' + (name || id), 'Kilo · ' + (name || id)],
      url: 'https://kilo.ai/docs/getting-started/using-kilo-for-free',
      source: feed.url,
      type: 'free',
      benefit: ['免费文本调用 · 请核对型号', 'Free text usage · verify model ID'],
      rule: [
        '在 Kilo Gateway 中选择 ' + id + '，确认显示免费。可能限速，附加功能可能收费。请勿发送敏感内容。',
        'Select ' +
          id +
          ' in Kilo Gateway and verify the free label. Limits and add-on charges may apply. Avoid sensitive data.',
      ],
    }))
  return result.map(({ name, id, context, promptCap }) => ({
    ...(promptCap ? { promptCap } : {}),
    ...(context ? { context } : {}),
    id: 'model:' + id,
    name: [name || id, name || id],
    url: 'https://openrouter.ai/' + id,
    source: feed.url,
    type: 'free',
    benefit: decisions
      ? ['免费判断与评分 · 有限流', 'Free evaluations · rate limits apply']
      : ['免费模型 · 按平台限速', 'Free model · rate limits apply'],
    rule: decisions
      ? [
          '在 OpenRouter Decisions API 中选择 ' +
            id +
            ' 做分类或评分。该接口不生成聊天回复。仅核对基础调用价格，其他功能可能收费。勿上传敏感记录。',
          'Use ' +
            id +
            ' with the OpenRouter Decisions API for classification or scoring. It does not produce chat replies. Add-ons may cost extra. Avoid sensitive data.',
        ]
      : [
          '登录 OpenRouter 选用 :free 版本，仅核对了文本输入输出价格。留意限流和附加功能费用。',
          'Use the :free variant. Text input and output checked. Rate limits and add-on charges may apply.',
        ],
  }))
}

export function headlines(feed, raw) {
  const results = new Map()
  let entries = 0
  function add(title, href) {
    if (!title || !href) return
    const url = official(href, feed.url)
    if (!url || url.length > 900) return
    entries++
    const label = strip(title).slice(0, 180)
    if (key.test(label)) results.set(url, { id: 'post:' + url, title: label, url, publisher: feed.name })
  }
  if (feed.kind === 'docs') {
    for (const [, title, url] of raw.matchAll(/\[([^\]\n]+)\]\(([^\s)]+)\)/g)) add(title, url)
  } else if (feed.kind === 'news') {
    for (const a of dom.getElementsByTagName('a', parseDocument(raw))) {
      if (a.attribs.href?.startsWith('/news/')) add(dom.textContent(a), a.attribs.href)
    }
  } else {
    const xml = parseDocument(raw, { xmlMode: true })
    for (const node of dom.findAll((x) => ['item', 'entry'].includes(x.name), xml.children)) {
      const child = (name) => dom.getElementsByTagName(name, node, true, 1)[0]
      const link = child('link')
      if (child('title') && link)
        add(dom.textContent(child('title')), link.attribs.href || dom.textContent(link))
    }
  }
  if (!entries) throw Error('Unexpected feed structure')
  return [...results.values()]
}

const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
const maxBytes = 5_000_000

// Store only response validators. A failed read must never replace a successful catalog.
export async function requestText(url, previous, { request = fetch, pause = sleep } = {}) {
  const headers = { 'user-agent': 'PerkRadar/1.2 (+https://github.com/k48561276-a11y/Perk-Radar)' }
  if (previous?.lastOK && previous.url === url) {
    if (previous.etag) headers['If-None-Match'] = previous.etag
    if (previous.modified) headers['If-Modified-Since'] = previous.modified
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    let response
    try {
      response = await request(url, { headers, signal: AbortSignal.timeout(18000) })
    } catch {
      if (attempt === 2) throw Error('Network unavailable')
      await pause(800 * 2 ** attempt)
      continue
    }
    if (response.status === 304) return { cached: true }
    if (!response.ok) {
      await response.body?.cancel()
      const error = Error('HTTP ' + response.status)
      const retry = response.headers.get('retry-after')
      if (retry) {
        const until = /^\d+$/.test(retry) ? Date.now() + 1000 * Number(retry) : Date.parse(retry)
        if (until > Date.now()) error.retryAt = until
      }
      if (response.status === 429) error.retryAt ??= Date.now() + 60000
      if (error.retryAt || response.status < 500 || attempt === 2) throw error
      await pause(800 * 2 ** attempt)
      continue
    }
    const data = []
    let size = 0
    // fetch resolves at headers. A later disconnect must discard partial bytes
    // and consume the same retry budget as a failure to connect.
    try {
      for await (const chunk of response.body) {
        size += chunk.length
        if (size > maxBytes) break
        data.push(chunk)
      }
    } catch {
      if (attempt === 2) throw Error('Network unavailable')
      await pause(800 * 2 ** attempt)
      continue
    }
    if (size > maxBytes) throw Error('Response too large')
    return {
      raw: Buffer.concat(data).toString('utf8'),
      etag: response.headers.get('etag'),
      modified: response.headers.get('last-modified'),
    }
  }
}

export async function readSource(feed, previous, load = requestText) {
  const { name, url, kind, parse } = feed
  const base = { name, url, kind }
  if (previous?.url !== url) previous = null
  try {
    const page = await load(url, previous)
    const lastOK = new Date().toISOString()
    if (page.cached && previous?.lastOK && Array.isArray(previous.items))
      return {
        ...base,
        items: previous.items,
        etag: previous.etag,
        modified: previous.modified,
        cached: true,
        lastOK,
        ok: true,
      }
    const raw = typeof page === 'string' ? page : page.raw
    if (typeof raw !== 'string') throw Error('Invalid response')
    const items = parse ? parse(raw, feed) : kind === 'models' ? freeModels(raw, feed) : headlines(feed, raw)
    if (
      !Array.isArray(items) ||
      items.some((x) => !x.id || !(parse ? official(x.url, url) : x.url?.startsWith('https://')))
    )
      throw Error('Invalid items')
    return { ...base, items, lastOK, ok: true, etag: page.etag, modified: page.modified }
  } catch (error) {
    const reason = /^(HTTP \d{3}|Network unavailable|Response too large)$/.test(error?.message)
      ? error.message
      : 'Source rejected'
    return {
      ...base,
      items: previous?.items || [],
      lastOK: previous?.lastOK || null,
      etag: previous?.etag,
      modified: previous?.modified,
      ok: false,
      reason,
      retryAt: error?.retryAt,
    }
  }
}

// Three workers, at least 800 ms between starts on the same origin. Honour provider cooldowns.
export async function scanSources(list, previous = [], { load = requestText, pause = sleep } = {}) {
  const results = [],
    next = new Map()
  let cursor = 0
  async function worker() {
    while (cursor < list.length) {
      const i = cursor++,
        f = list[i]
      const old = previous.find((x) => x.url === f.url)
      if (old?.retryAt > Date.now()) {
        results[i] = old
        continue
      }
      const host = new URL(f.url).origin
      const start = Math.max(next.get(host) || 0, Date.now())
      next.set(host, start + 800)
      if (start > Date.now()) await pause(start - Date.now())
      results[i] = await readSource(f, old, load)
    }
  }
  await Promise.all([worker(), worker(), worker()])
  return results
}
