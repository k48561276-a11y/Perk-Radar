import { added } from './site/added.mjs'
import { soon, visible } from './catalog.mjs'

export const homepage = 'https://k48561276-a11y.github.io/Perk-Radar/'
export const repo = 'https://github.com/k48561276-a11y/Perk-Radar'
export const day = 86400000
const includes = (list, id) => list.split(' ').includes(id)
const api =
  'tencent-tts tencent-asr tencent-exam-ocr bailian-asr bailian-tts baidu-tts baidu-asr xfyun-tts azure-speech-f0 notetakers-stt ' +
  'grexlabs-keyless blockrun-keyless jina-reader jina-key you-mcp you-search pollinations-key openrouter-free-tier vercel-gateway-credit mercury-launch ocr-space liquid-api-trial ' +
  'qiniu-conatus stability-welcome assemblyai-trial dtmaas-new modelscope-daily nim-prototype moss-live tokenhub spark bailian workers-ai kimi-new-api gemini-api cohere-trial tavily firecrawl exa deepgram speechmatics groq-free sambacloud-free tokenwatt-qwen vercel-parallel-fast voyage-credits ark-trial coderouter-trial'
const dev =
  'zed-pro-trial zed-student kiro-free kiro-pro-trial kiro-student kiro-referral kiro-startups ark-minimax-m4 freebuff-code xfyun-first oss codex scnet copilot-free copilot-student cursor-free pinecone qdrant langsmith hf-static gcloud-trial azure-student gcloud-startup ms-startups aws-start jetbrains-ai devin-free zcode-start trae-team trae-review trae-daily trae-invite trae-offpeak codearts-new codearts-student codearts-upgrade qoder-trial v0-free bolt lovable coderabbit-oss claude-oss greptile-oss replit-holiday workbuddy-free adp-monthly adp-docs'
const china =
  'tencent-tts tencent-asr tencent-exam-ocr bailian-asr bailian-tts baidu-tts baidu-asr xfyun-tts ' +
  'tokenhub kimi-new-api bailian trae-team trae-review trae-daily trae-invite trae-offpeak siliconflow-xing siliconflow-id qwen-shop workbuddy-free adp-bundle'
const excludedMarkets = {
  'pixel11-pro': ['CN'],
  'kiro-startups': 'AR BY BR CN HK MO TW CU FR DE IR IT MX KP PL RU ES SY AE'.split(' '),
  'kiro-referral': 'AR AU BR FR DE HK ID IT MY MX PL PH ES TH VN SG RU CU IR KP SY BY AE'.split(' '),
}
const renewal = 'kiro-pro-trial openart-holiday gemini qwen-intro chatgpt-veterans google-career-pro vercel-holiday pixel11-pro chromebook-ai-pro'
const slots = {
  US: ['gemini', 'chatgpt-veterans', 'chatgpt-adobe'],
  'US CA': ['codex'],
  'US CA AU KR': ['gemini-agent'],
  'AU AT BE BR BG CA CR CY CZ DK EE FI FR DE GR HU IN IE IT JP LV LT LU MT MX NL NO PL PT RO SK SI ZA ES SE TW GB US': ['chromebook-ai-pro'],
}
export const markets = [...new Set(['US', 'CA', 'CN', ...Object.keys(slots).flatMap((key) => key.split(' '))])]
export function terms(x) {
  const id = x.id
  const regions = includes(china, id)
    ? ['CN']
    : (Object.entries(slots)
        .find(([, ids]) => ids.includes(id))?.[0]
        .split(' ') ?? [])
  return {
    regions,
    excluded: Object.hasOwn(excludedMarkets, id) ? excludedMarkets[id] : [],
    age: ['claude-oss', 'gemini-agent', 'chromebook-ai-pro', 'zed-student', 'kiro-student', 'kiro-startups', 'kiro-referral'].includes(id) ? 'adult' : null,
    starts: x.starts ?? (id === 'siliconflow-xing' ? '2026-12-16' : null),
    renewal: includes(renewal, id) ? 'auto' : null,
    eligibility: x.rule,
    listed: added[id] || x.reviewed || null,
    review: x.reviewed || null,
    status: x.pending ? 'pending' : x.reviewed ? 'reviewed' : 'feed',
    freeApi: x.type === 'free' || includes(api, id),
    developer: x.type === 'free' || includes(api, id) || includes(dev, id),
  }
}
export function matchesRegion(x, market) {
  if (!market) return true
  const { regions, excluded } = terms(x)
  if (market === 'unknown') return !regions.length && !excluded.length
  return regions.includes(market)
}

export function dateKey(time) {
  return new Date(time + 8 * 3600000).toISOString().slice(0, 10)
}
export const ranks = ['all', 'popular', 'api', 'ending', 'latest', 'student', 'developer', 'today']
export function rank(list, key, now, counts = {}) {
  const current = visible(list, now)
  if (key === 'all') return current
  const score = (x) => (Number.isSafeInteger(counts[x.id]) ? counts[x.id] : 0)
  if (key === 'popular') return current.filter((x) => score(x) > 0).sort((a, b) => score(b) - score(a))
  if (key === 'ending')
    return current.filter((x) => soon(x, now)).sort((a, b) => Date.parse(a.expires) - Date.parse(b.expires))
  return current
    .filter((x) => {
      const info = terms(x)
      if (key === 'api') return info.freeApi
      if (key === 'developer') return info.developer
      if (key === 'student') return x.type === 'student'
      if (key === 'today')
        return (info.listed && dateKey(Date.parse(info.listed)) === dateKey(now)) || soon(x, now, 1)
      return Boolean(info.listed)
    })
    .sort(
      (a, b) =>
        (Date.parse(terms(b).listed) || 0) - (Date.parse(terms(a).listed) || 0) ||
        a.name[1].localeCompare(b.name[1], 'en'),
    )
}
// Store on this browser only. Counts reflect deliberate opens, never page loads.
export function historyFor(entries, now, id) {
  const start = dateKey(now - 6 * day),
    end = dateKey(now)
  const rows = (Array.isArray(entries) ? entries : []).filter(
    (e) =>
      Array.isArray(e) &&
      e.length === 2 &&
      typeof e[0] === 'string' &&
      typeof e[1] === 'string' &&
      e[0] >= start &&
      e[0] <= end,
  )
  if (id) rows.push([end, id])
  const recent = rows.slice(-2000)
  const counts = Object.create(null)
  for (const [, code] of recent) counts[code] = (counts[code] || 0) + 1
  return { entries: recent, counts }
}
export function detailURL(x, language = 'en', base = homepage) {
  if (x.reviewed && /^[a-z0-9-]+$/.test(x.id))
    return base + (language === 'zh-CN' ? '' : 'en/') + 'offers/' + x.id + '/'
  return base + '?offer=' + encodeURIComponent(x.id) + '&lang=' + encodeURIComponent(language)
}

const formats = new Map()
export function timeLabel(iso, locale, zone, compact = false) {
  if (!iso) return ''
  const date = new Date(iso)
  const key = locale + '|' + zone + '|' + compact
  if (!formats.has(key))
    formats.set(
      key,
      new Intl.DateTimeFormat(locale, {
        timeZone: zone,
        year: compact ? undefined : 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }),
    )
  return formats.get(key).format(date)
}
// ECB reference rates per euro. Do not represent old or missing quotes as current.
export const rates = {
  date: '2026-12-18',
  EUR: 1,
  USD: 1.0704,
  CNY: 7.1757,
  JPY: 172.87,
  KRW: 1439.74,
  GBP: 0.83648,
  HKD: 8.3868,
  CAD: 1.5453,
  AUD: 1.6548,
}
export const fxSource =
  'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html'
export const currencies = Object.keys(rates).filter((key) => key !== 'date')
export function equivalents(x, currency, lang, now = Date.now()) {
  if (!currencies.includes(currency) || Math.abs(now - Date.parse(rates.date)) > 7 * day) return []
  const output = new Intl.NumberFormat(lang, { style: 'currency', currency })
  return [...x.benefit[1].matchAll(/(US\$|\$|CNY\s*|¥)([0-9]+(?:,[0-9]{3})*(?:\.\d+)?)/g)].flatMap(
    ([text, symbol, num]) => {
      const base = symbol.includes('$') ? 'USD' : 'CNY'
      const amount = Number(num.replaceAll(',', ''))
      if (currency === base || !Number.isFinite(amount)) return []
      return [text + ' ≈ ' + output.format((amount * rates[currency]) / rates[base])]
    },
  )
}
