import React, { useEffect, useMemo, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Radar, Globe, RefreshCw, ArrowUpRight, Bell, Search, Bookmark, X, ChevronDown } from 'lucide-react'
import { deadlineLabel, visible, soon } from './catalog.mjs'
import { resolveDialog, dialogURL } from './offer-dialog.mjs'
import { readPreference, watchPreference, changeBookmark } from './preferences.mjs'
import { countUsage } from './site/metrics.mjs'

import { SlidersHorizontal, BookOpen, Rss, ArrowDownToLine, GitFork, Star } from 'lucide-react'
import { Details, saveFile } from './site/share.jsx'
import { locales, codes, languages, original, tr } from './locale.mjs'
import {
  repo,
  homepage,
  terms,
  timeLabel,
  ranks,
  rank,
  matchesRegion,
  markets,
  currencies,
  historyFor,
  detailURL,
} from './discovery.mjs'
import { engagement } from './site/metrics.mjs'
const params = new URLSearchParams(location.search)
const routeLang = locales.indexOf(params.get('lang') || document.documentElement.dataset.locale)
const base = __SITE_URL__ || homepage
const initial = params.get('offer')
const historyKey = 'perks.recent.v1'
const zones = [
  ...new Set([
    'Asia/Shanghai',
    'UTC',
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    'America/New_York',
    'America/Los_Angeles',
    'Europe/London',
    'Europe/Paris',
    'Asia/Tokyo',
    'Asia/Seoul',
    'Asia/Kolkata',
    'Australia/Sydney',
  ]),
]
function stored(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
function remember(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* session only */
  }
}
function Select({ title, value, options, change }) {
  return (
    <label className="facet">
      <span>{title}</span>
      <select aria-label={title} value={value} onChange={(e) => change(e.target.value)}>
        {options.map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>
    </label>
  )
}
function Digest({ rows, lang, title }) {
  const exportRows = () => {
    const lines = rows.map((x) =>
      [x.name[original(lang)], x.benefit[original(lang)], x.source, detailURL(x, locales[lang], base)].join(
        '\n',
      ),
    )
    saveFile(
      new Blob([[title, ...lines].join('\n\n')], { type: 'text/plain;charset=UTF-8' }),
      'Perk-Radar.txt',
    )
  }
  return (
    <button disabled={!rows.length} onClick={exportRows}>
      <ArrowDownToLine size={16} />
      {tr(lang, 'download')}
    </button>
  )
}
const kinds = ['all', 'free', 'quota', 'plan', 'task', 'new', 'student', 'apply', 'verify', 'paid', 'discount']
const seed = JSON.parse(document.getElementById('seed').textContent)
const live = !__PUBLIC_DEMO__ && location.protocol.startsWith('http')
function useSaved(key) {
  const [value, set] = useState(() => readPreference(key))
  const localOnly = useRef(false)
  useEffect(
    () =>
      watchPreference(key, (next) => {
        localOnly.current = false
        set(next)
      }),
    [key],
  )
  function persist(next) {
    set(next)
    try {
      localStorage.setItem('perks.v1.' + key, JSON.stringify(next))
      localOnly.current = false
    } catch {
      localOnly.current = true
    }
  }
  if (key === 'saved') {
    return [value, (id, add) => persist(changeBookmark(id, add, value, localOnly.current ? null : undefined))]
  }
  return [value, persist]
}
function External({ href, children, ...props }) {
  return (
    <a target="_blank" rel="noopener noreferrer" href={href} {...props}>
      {children}
      {!__PUBLIC_DEMO__ && <ArrowUpRight size={18} />}
    </a>
  )
}
function Clock({ at, lang, zone }) {
  return at ? (
    <time dateTime={at}>
      {new Date(at).toLocaleString(locales[lang], {
        timeZone: zone,
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })}
    </time>
  ) : (
    <>{tr(lang, 'noScan')}</>
  )
}
function Modal({ lang, onClose, title, children }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.showModal()
  }, [])
  return (
    <dialog
      aria-labelledby="dialogtitle"
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close()
      }}
    >
      <section>
        <button aria-label={tr(lang, 'close')} className="close" onClick={() => ref.current.close()}>
          <X />
        </button>
        <h2 id="dialogtitle">{title}</h2>
        {children}
      </section>
    </dialog>
  )
}
function Header({ lang, setLang, sources, setSources, show }) {
  const t = (key) => tr(lang, key)
  return (
    <header>
      <div className="wrap">
        <button className="brand" onClick={() => setSources(false)}>
          <Radar />
          Perk Radar
        </button>
        <nav>
          {[t('nav'), t('sources')].map((label, i) => (
            <button key={i} aria-pressed={sources === !!i} onClick={() => setSources(!!i)}>
              {label}
            </button>
          ))}
        </nav>
        <div className="tools">
          <button className="book" onClick={() => show('guide')} aria-label={t('guide')} title={t('guide')}>
            <BookOpen />
          </button>
          <label className="language">
            <Globe />
            {codes[lang]}
            <ChevronDown size={12} />
            <select value={lang} aria-label="Language" onChange={(e) => setLang(Number(e.target.value))}>
              {languages.map((name, i) => (
                <option key={i} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <a href={repo} target="_blank" rel="noreferrer">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .6A11.7 11.7 0 0 0 8.3 23.4c.6.1.8-.3.8-.6v-2.3c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2 0 1.8 1.2 1.8 1.2 1.1 1.9 2.8 1.4 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.2-3.2 0 0 1-.3 3.3 1.2a11.7 11.7 0 0 1 6 0C17.6 4.8 18.6 5 18.6 5c.7 1.7.3 2.9.2 3.2.8.8 1.2 1.9 1.2 3.2 0 4.5-2.8 5.5-5.5 5.8.5.4.9 1.2.9 2.3v3.3c0 .3.2.7.8.6A11.7 11.7 0 0 0 12 .6Z" />
            </svg>
            GitHub
          </a>
        </div>
      </div>
    </header>
  )
}
function Banner({ item, en, lang, saved, save, show }) {
  return (
    <section className="banner">
      <div className="dial" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <h2>
        {item.name[en]} · {item.benefit[en]}
      </h2>
      <p>{item.rule[en]}</p>
      <External className="cta" href={item.url}>
        {tr(lang, 'official')}
      </External>
      <button className="banner-more" onClick={() => show({ id: item.id })}>
        {tr(lang, 'view')} ↗
      </button>
      <button
        className="bookmark featured"
        aria-label={tr(lang, 'save') + ' ' + item.name[en]}
        aria-pressed={saved.includes(item.id)}
        onClick={() => save(item.id, !saved.includes(item.id))}
      >
        <Bookmark size={20} fill={saved.includes(item.id) ? 'currentColor' : 'none'} />
      </button>
    </section>
  )
}
function Offers({ items, en, lang, show, now, counts, zone, setZone, money, setMoney, forget }) {
  const [tab, change] = useState(0),
    [kind, filter] = useState('all'),
    [query, search] = useState('')
  const [saved, save] = useSaved('saved')
  const searchInput = useRef(null)
  const [market, region] = useState(''),
    [sort, order] = useState('all')
  const [tune, configure] = useState(false)
  const t = (key) => tr(lang, key)
  const featured =
    items[0]?.id === 'qwen' && tab === 0 && kind === 'all' && !query && !market && sort === 'all'
  const active = query || kind !== 'all' || sort !== 'all' || market
  const filtered = items.filter(
    (x) =>
      (!featured || x.id !== 'qwen') &&
      (tab === 0 || (tab === 1 ? soon(x, now) : saved.includes(x.id))) &&
      (kind === 'all' || x.type === kind) &&
      matchesRegion(x, market) &&
      [...x.name, ...x.benefit, ...x.rule, x.id]
        .join(' ')
        .normalize('NFKC')
        .toLowerCase()
        .includes(query.trim().normalize('NFKC').toLowerCase()),
  )
  const rows = rank(filtered, sort, now, counts)
  if (tab === 1 && sort === 'all') rows.sort((a, b) => Date.parse(a.expires) - Date.parse(b.expires))
  const prompt = t('search')
  const guide =
    sort === 'popular'
      ? 'popularNote'
      : sort === 'today'
        ? 'dailyNote'
        : sort === 'ending'
          ? 'soon'
          : 'rankNote'
  const regionOptions = useMemo(() => {
    const names = new Intl.DisplayNames([locales[lang]], { type: 'region' })
    const order = new Intl.Collator(locales[lang])
    return markets.map((code) => [code, names.of(code)]).sort((a, b) => order.compare(a[1], b[1]))
  }, [lang])
  return (
    <>
      {featured && <Banner item={items[0]} {...{ en, lang, saved, save, show }} />}
      <div className="filters">
        <div className="tabs">
          {[t('alltab'), t('soon'), t('saved')].map((s, i) => (
            <button aria-pressed={tab === i} key={i} onClick={() => change(i)}>
              {s}
            </button>
          ))}
        </div>
        <div className="controls">
          <label>
            <select value={kind} aria-label={t('all')} onChange={(e) => filter(e.target.value)}>
              {kinds.map((k) => (
                <option value={k} key={k}>
                  {t(k)}
                </option>
              ))}
            </select>
            <ChevronDown size={17} />
          </label>
          <label>
            <Search size={19} />
            <input
              ref={searchInput}
              aria-label={prompt}
              type="search"
              placeholder={prompt}
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        </div>
        {active && (
          <button
            type="button"
            className="claim"
            onClick={() => {
              search('')
              filter('all')
              region('')
              order('all')
              searchInput.current?.focus()
            }}
          >
            {t('clear')}
          </button>
        )}
      </div>
      <div className="browse">
        <label className="ranking">
          <SlidersHorizontal size={16} />
          <select aria-label={t('sort')} value={sort} onChange={(e) => order(e.target.value)}>
            {ranks.map((k) => (
              <option key={k} value={k}>
                {t(k === 'all' ? 'default' : k)}
              </option>
            ))}
          </select>
        </label>
        <button aria-expanded={tune} onClick={() => configure(!tune)}>
          <Globe size={16} />
          {market ? (market === 'unknown' ? t('unknown') : market) : t('region')} ·{' '}
          {zone.split('/').pop().replaceAll('_', ' ')}
          {money ? ' · ' + money : ''} <ChevronDown size={14} />
        </button>
        <span className="result-count" aria-live="polite">
          {rows.length + (featured ? 1 : 0)} / {items.length}
        </span>
      </div>
      {tune && (
        <div className="tune">
          <Select
            title={t('market')}
            value={market}
            change={region}
            options={[
              ['', t('region')],
              ...regionOptions,
              ['unknown', t('unknown')],
            ]}
          />
          <Select title={t('zone')} value={zone} change={setZone} options={zones.map((x) => [x, x])} />
          <Select
            title={t('money')}
            value={money}
            change={setMoney}
            options={[['', t('money')], ...currencies.map((x) => [x, x])]}
          />
        </div>
      )}
      {sort !== 'all' && (
        <aside className="sortnote">
          {t(guide)}
          {['today', 'popular'].includes(sort) && (
            <Digest rows={rows} lang={lang} title={t(sort) + ' · ' + t(guide)} />
          )}
          {sort === 'popular' && <button onClick={forget}>{t('resetHistory')}</button>}
        </aside>
      )}
      <div className="list">
        <div className="row head">
          {[t('platform'), t('condition'), t('end'), t('action')].map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        {rows.map((x, i) => {
          const marked = saved.includes(x.id)
          const label = x.name[en]
          return (
            <article className="row" key={x.id}>
              <button className="item" onClick={() => show({ id: x.id })}>
                <b className={'letter l' + (i % 4)}>{x.id === 'spark' ? 'X' : x.name[1][0].toUpperCase()}</b>
                <span>
                  {label}
                  <small>{x.benefit[en]}</small>
                  {sort === 'popular' && <small>× {counts[x.id]}</small>}
                  {sort === 'latest' && <small>{terms(x).listed?.slice(0, 10)}</small>}
                </span>
              </button>
              <div>
                <span className={'badge ' + x.type}>{t(x.type)}</span>
              </div>
              <span className="end">
                {x.expires ? timeLabel(x.expires, locales[lang], zone, true) : t('unknown')}
              </span>
              <div className="actions">
                <button className="claim" onClick={() => show({ id: x.id })}>
                  {['paid', 'plan', 'apply', 'student', 'discount'].includes(x.type) ? t('view') : t('claim')}
                  {!__PUBLIC_DEMO__ && <ArrowUpRight size={18} />}
                </button>
                <button
                  className="bookmark"
                  aria-label={tr(lang, 'save') + ' ' + label}
                  aria-pressed={marked}
                  onClick={() => save(x.id, !marked)}
                >
                  <Bookmark size={22} fill={marked ? 'currentColor' : 'none'} />
                </button>
              </div>
            </article>
          )
        })}
        {!rows.length && <p className="empty">{t('empty')}</p>}
      </div>
    </>
  )
}
function Sources({ data, en, lang, zone }) {
  const t = (key) => tr(lang, key)
  return (
    <>
      <p>{t('news')}</p>
      {data.news.map((x) => (
        <p key={x.id}>
          <External href={x.url}>
            {x.publisher} · {x.title}
          </External>
        </p>
      ))}
      <div className="list">
        {data.sources.map((x) => (
          <article className="row" key={x.url}>
            <External href={x.url}>{x.name}</External>
            <span>{t(x.ok ? 'ok' : 'failed')}</span>
            <Clock at={x.lastOK} {...{ lang, zone }} />
            <span>{x.ok ? x.count : '—'}</span>
          </article>
        ))}
        {!data.sources.length && (
          <p className="empty">{en ? 'Run npm start to scan feeds.' : '运行 npm start 开始检查。'}</p>
        )}
      </div>
    </>
  )
}
function App() {
  const [storedLang, storeLang] = useSaved('lang')
  const [forced, force] = useState(routeLang)
  const lang = forced >= 0 ? forced : storedLang
  const en = original(lang),
    t = (key) => tr(lang, key)
  const [optIn, allow] = useState(() => {
    try {
      return localStorage.getItem('perks.analytics') === 'yes'
    } catch {
      return false
    }
  })
  const [sources, setSources] = useState(false)
  const [selection, select] = useState(initial ? { id: initial } : null)
  const [history, setHistory] = useState(() => stored(historyKey, []))
  const [zone, chooseZone] = useState(() => zones.find((x) => x === stored('perks.zone', null)) || zones[0])
  const [money, chooseMoney] = useState(() => currencies.find((x) => x === stored('perks.money', null)) || '')
  function setZone(z) {
    chooseZone(z)
    remember('perks.zone', z)
  }
  function setMoney(c) {
    chooseMoney(c)
    remember('perks.money', c)
  }
  function syncAddress(value, language) {
    if (!['http:', 'https:'].includes(location.protocol)) return
    const pagesBase = __PUBLIC_DEMO__ && !__COUNT_USAGE__ ? base : undefined
    const next = dialogURL(location.href, value, language, pagesBase)
    if (next.href !== location.href) {
      try {
        window.history.replaceState(window.history.state, '', next)
      } catch {
        // Embedded previews can restrict history updates. Keep the dialog usable.
      }
    }
  }
  function setLang(id) {
    force(-1)
    storeLang(id)
    syncAddress(selection, locales[id])
  }
  function forget() {
    setHistory([])
    remember(historyKey, [])
  }
  function measured(kind) {
    if (__COUNT_USAGE__) engagement(kind)
  }
  function show(value) {
    if (value?.id) {
      const rows = historyFor(history, Date.now(), value.id).entries
      setHistory(rows)
      remember(historyKey, rows)
      measured('detail')
    }
    select(value)
    syncAddress(value)
  }
  const [data, setData] = useState(seed),
    [now, tick] = useState(Date.now),
    [offline, fail] = useState(false)
  useEffect(() => {
    document.documentElement.lang = locales[lang]
  }, [lang])
  useEffect(() => {
    async function reload() {
      tick(Date.now())
      if (!live) return
      try {
        const res = await fetch('/radar.json', { cache: 'no-store' })
        if (!res.ok) throw Error()
        const next = await res.json()
        if (!Array.isArray(next.items)) throw Error()
        setData(next)
        fail(false)
      } catch {
        fail(true)
      }
    }
    reload()
    const timer = setInterval(reload, 30000)
    return () => clearInterval(timer)
  }, [])
  const items = visible(data.items, now)
  const dialog = resolveDialog(selection, items)
  const deadline = dialog?.expires
  useEffect(() => {
    if (!deadline) return
    // Wake the detail view at expiry, including after a suspended tab resumes.
    const refresh = () => tick(Date.now())
    const remaining = Date.parse(deadline) - Date.now()
    const timer = remaining <= 60000 ? setTimeout(refresh, Math.max(0, remaining)) : null
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [deadline, now])
  const stale = !data.at || now - Date.parse(data.at) > 7200000
  return (
    <>
      <Header {...{ lang, setLang, sources, setSources, show }} />
      <main className="wrap">
        <div className="title">
          <h1>{t(sources ? 'sources' : 'title')}</h1>
          <span className="stamp">
            <RefreshCw />
            {t(!live || offline || stale ? 'snapshot' : 'update')} <Clock at={data.at} {...{ lang, zone }} />
          </span>
          <button className="subscribe" onClick={() => show('subscribe')}>
            <Bell />
            {t('alerts')}
          </button>
        </div>
        {sources ? (
          <Sources {...{ data, en, lang, zone }} />
        ) : (
          <Offers
            counts={historyFor(history, now).counts}
            {...{ items, en, lang, show, now, zone, setZone, money, setMoney, forget }}
          />
        )}
        <footer>
          {t('dates')} · {zone}
          <External href={repo + '/issues/new?template=feedback.yml'}>{t('feedback')}</External>
          <External href={repo}>
            <Star size={15} />
            Star
          </External>
          <External href={repo + '/fork'}>
            <GitFork size={15} />
            Fork
          </External>
          <button onClick={() => show('guide')}>{t('guide')}</button>
          {__COUNT_USAGE__ && (
            <button onClick={() => show('privacy')}>{en ? 'Anonymous counts' : '匿名访问统计'}</button>
          )}
          {data.sources.some((s) => !s.ok) && (
            <button onClick={() => setSources(true)}>{en ? 'Some checks failed' : '部分来源检查失败'}</button>
          )}
        </footer>
      </main>
      {dialog && (
        <Modal
          lang={lang}
          onClose={() => show(null)}
          title={
            typeof dialog === 'string'
              ? t({ unavailable: 'dead', subscribe: 'alerts', guide: 'guide', privacy: 'Privacy' }[dialog])
              : dialog.name[en]
          }
        >
          {dialog === 'unavailable' ? (
            <p>{t('dates')}</p>
          ) : dialog === 'guide' ? (
            <>
              <p>{t('intro')}</p>
              <p>{t('dates')}</p>
              <p>{t('popularNote')}</p>
              <External href={repo + '/blob/main/CONTRIBUTING.md'}>GitHub · {t('guide')}</External>
            </>
          ) : dialog === 'privacy' ? (
            <>
              <p>
                {en
                  ? 'The optional demo counts visible tab sessions, first interactions, offer opens, completed shares and returning browsers in daily totals. No account, search, bookmark or visitor identifier is sent. DNT and GPC disable counters. Browser events cannot measure people.'
                  : '备用演示汇总可见会话、互动、详情打开、完成分享与回访浏览器事件。不发送账户、搜索词、收藏或访客标识。DNT 和 GPC 可停用。互动不代表人数。'}
              </p>
              <label className="opt">
                <input
                  type="checkbox"
                  checked={optIn}
                  disabled={Boolean(navigator.globalPrivacyControl || navigator.doNotTrack === '1')}
                  onChange={(e) => {
                    try {
                      localStorage.setItem('perks.analytics', e.target.checked ? 'yes' : 'no')
                      if (!e.target.checked) localStorage.removeItem('perks.previousDay')
                      allow(e.target.checked)
                    } catch {
                      allow(false)
                    }
                  }}
                />
                {en
                  ? 'Include my anonymous open, share and return events'
                  : '允许汇总我的匿名详情、分享和回访事件'}
              </label>
              <External href="/stats.json">JSON</External>
            </>
          ) : dialog === 'subscribe' ? (
            <>
              <p>{t('setup')}</p>
              <div className="sharetools">
                <External href={repo + '#notifications'}>{t('guide')}</External>
                <External href={live ? '/feed.xml' : base + 'feed.xml'}>
                  <Rss size={15} /> RSS
                </External>
              </div>
            </>
          ) : (
            <>
              <strong>{dialog.benefit[en]}</strong>
              {lang > 1 && <div className="term-note">{t('fallback')}</div>}
              <p lang={locales[en]}>{dialog.rule[en]}</p>
              <div className="sharetools primary">
                <External className="cta" href={dialog.url}>
                  {t('official')}
                </External>
                <External href={dialog.source}>{t('source')}</External>
              </div>
              <Details
                item={dialog}
                key={dialog.id}
                {...{ lang, zone, money, base }}
                onShare={() => measured('share')}
              />
            </>
          )}
        </Modal>
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
if (__COUNT_USAGE__) countUsage()
