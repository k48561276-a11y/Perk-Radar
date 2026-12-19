import React, { useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Radar,
  Globe,
  RefreshCw,
  ArrowUpRight,
  Bell,
  Search,
  Bookmark,
  X,
  ChevronDown,
} from 'lucide-react'
import { deadlineLabel, visible, soon } from './catalog.mjs'
import { resolveDialog } from './offer-dialog.mjs'
import { readPreference, watchPreference, changeBookmark } from './preferences.mjs'
import { countUsage } from './site/metrics.mjs'

const repo = 'https://github.com/k48561276-a11y/Perk-Radar'
const kinds = {
  all: ['全部条件', 'All requirements'],
  free: ['免费模型', 'Free model'],
  quota: ['免费额度', 'Free quota'],
  plan: ['免费方案', 'Free plan'],
  task: ['完成任务', 'Task'],
  new: ['新用户', 'New user'],
  student: ['学生认证', 'Student'],
  apply: ['提交申请', 'Apply'],
  verify: ['实名认证', 'Verify ID'],
  paid: ['付费优惠', 'Paid deal'],
}
const seed = JSON.parse(document.getElementById('seed').textContent)
const live = !__PUBLIC_DEMO__ && location.protocol.startsWith('http')
function useSaved(key) {
  const [value, set] = useState(() => readPreference(key))
  const localOnly = useRef(false)
  useEffect(() => watchPreference(key, (next) => {
    localOnly.current = false
    set(next)
  }), [key])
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
function Clock({ at, en }) {
  return at ? (
    <time dateTime={at}>
      {new Date(at).toLocaleString(en ? 'en-GB' : 'zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })}
    </time>
  ) : (
    <>{en ? 'Not scanned' : '尚未扫描'}</>
  )
}
function Modal({ onClose, title, children }) {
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
        <button aria-label="关闭 Close" className="close" onClick={() => ref.current.close()}>
          <X />
        </button>
        <h2 id="dialogtitle">{title}</h2>
        {children}
      </section>
    </dialog>
  )
}
function Header({ en, setEn, sources, setSources }) {
  return (
    <header>
      <div className="wrap">
        <button className="brand" onClick={() => setSources(false)}>
          <Radar />
          Perk Radar
        </button>
        <nav>
          {[en ? 'Offers' : '福利看板', en ? 'Sources' : '监控来源'].map((label, i) => (
            <button key={i} aria-pressed={sources === !!i} onClick={() => setSources(!!i)}>
              {label}
            </button>
          ))}
        </nav>
        <div className="tools">
          <button onClick={() => setEn(1 - en)}>
            <Globe />
            {en ? '中文' : 'EN'}
          </button>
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
function Banner({ item, en, saved, save }) {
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
        {en ? 'Get offer' : '前往领取'}
      </External>
      <button
        className="bookmark featured"
        aria-label={(en ? 'Save ' : '收藏 ') + item.name[en]}
        aria-pressed={saved.includes(item.id)}
        onClick={() => save(item.id, !saved.includes(item.id))}
      >
        <Bookmark size={20} fill={saved.includes(item.id) ? 'currentColor' : 'none'} />
      </button>
    </section>
  )
}
function Offers({ items, en, show, now }) {
  const [tab, change] = useState(0),
    [kind, filter] = useState('all'),
    [query, search] = useState('')
  const [saved, save] = useSaved('saved')
  const searchInput = useRef(null)
  const featured = items[0]?.id === 'qwen' && tab === 0 && kind === 'all' && !query
  const rows = items.filter(
    (x) =>
      (!featured || x.id !== 'qwen') &&
      (tab === 0 || (tab === 1 ? soon(x, now) : saved.includes(x.id))) &&
      (kind === 'all' || x.type === kind) &&
      [...x.name, ...x.benefit, ...x.rule].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )
  if (tab === 1) rows.sort((a, b) => Date.parse(a.expires) - Date.parse(b.expires))
  const prompt = en ? 'Search platforms or offers' : '搜索平台或福利'
  return (
    <>
      {featured && <Banner item={items[0]} {...{ en, saved, save }} />}
      <div className="filters">
        <div className="tabs">
          {(en ? ['All offers', 'Next 7 days', 'Saved'] : ['全部福利', '即将到期', '已收藏']).map(
            (s, i) => (
              <button aria-pressed={tab === i} key={i} onClick={() => change(i)}>
                {s}
              </button>
            ),
          )}
        </div>
        <div className="controls">
          <label>
            <select value={kind} aria-label={kinds.all[en]} onChange={(e) => filter(e.target.value)}>
              {Object.entries(kinds).map(([k, v]) => (
                <option value={k} key={k}>
                  {v[en]}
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
        {(query || kind !== 'all') && (
          <button type="button" className="claim" onClick={() => {
            search('')
            filter('all')
            searchInput.current?.focus()
          }}>
            {en ? 'Clear filters' : '清除筛选'}
          </button>
        )}
      </div>
      <div className="list">
        <div className="row head">
          {(en
            ? ['Platform & benefit', 'Requirement', 'Deadline', 'Action']
            : ['平台与福利', '领取条件', '截止日期', '操作']
          ).map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        {rows.map((x, i) => {
          const marked = saved.includes(x.id)
          const label = x.name[en]
          return (
            <article className="row" key={x.id}>
              <button className="item" onClick={() => show({ id: x.id })}>
                <b className={'letter l' + (i % 4)}>
                  {x.id === 'spark' ? 'X' : x.name[1][0].toUpperCase()}
                </b>
                <span>
                  {label}
                  <small>{x.benefit[en]}</small>
                </span>
              </button>
              <div>
                <span className={'badge ' + x.type}>{kinds[x.type][en]}</span>
              </div>
              <span className="end">
                {x.expires
                  ? new Date(x.expires).toLocaleDateString(en ? 'en-GB' : 'zh-CN', {
                      month: 'short',
                      day: 'numeric',
                      timeZone: 'Asia/Shanghai',
                    }) + deadlineLabel(x.expires).slice(10)
                  : en
                    ? 'Unspecified'
                    : '未公布'}
              </span>
              <div className="actions">
                <button className="claim" onClick={() => show({ id: x.id })}>
                  {['paid', 'plan', 'apply', 'student'].includes(x.type)
                    ? (en ? 'View' : '查看') : en ? 'Claim' : '领取'}
                  {!__PUBLIC_DEMO__ && <ArrowUpRight size={18} />}
                </button>
                <button
                  className="bookmark"
                  aria-label={(en ? 'Save ' : '收藏 ') + label}
                  aria-pressed={marked}
                  onClick={() => save(x.id, !marked)}
                >
                  <Bookmark size={22} fill={marked ? 'currentColor' : 'none'} />
                </button>
              </div>
            </article>
          )
        })}
        {!rows.length && (
          <p className="empty">
            {en
              ? 'No results. Change the filters or bookmark an offer.'
              : '暂无结果，试试切换筛选条件或收藏福利。'}
          </p>
        )}
      </div>
    </>
  )
}
function Sources({ data, en }) {
  return (
    <>
      <p>
        {en
          ? 'New announcements are leads, not confirmed offers. The first scan creates a baseline.'
          : '首次检查建立基线。后续新增的公告仅为待核实线索，领取前请核对官方条款。'}
      </p>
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
            <span>{x.ok ? (en ? 'Reachable' : '连接正常') : en ? 'Failed' : '检查失败'}</span>
            <Clock at={x.lastOK} en={en} />
            <span>{x.ok ? x.count + (en ? ' matches' : ' 条匹配') : '—'}</span>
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
  const [en, setEn] = useSaved('lang'),
    [sources, setSources] = useState(false),
    [selection, show] = useState(null)
  const [data, setData] = useState(seed),
    [now, tick] = useState(Date.now),
    [offline, fail] = useState(false)
  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'zh-CN'
  }, [en])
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
      <Header {...{ en, setEn, sources, setSources }} />
      <main className="wrap">
        <div className="title">
          <h1>{sources ? (en ? 'Sources' : '监控来源') : en ? 'AI Perk Radar' : 'AI 福利雷达'}</h1>
          <span className="stamp">
            <RefreshCw />
            {!live || offline || stale ? (en ? 'Snapshot' : '快照') : en ? 'Updated' : '更新于'}{' '}
            <Clock at={data.at} en={en} />
          </span>
          <button className="subscribe" onClick={() => show('subscribe')}>
            <Bell />
            {en ? 'Alerts' : '订阅提醒'}
          </button>
        </div>
        {sources ? <Sources {...{ data, en }} /> : <Offers {...{ items, en, show, now }} />}
        <footer>
          {en
            ? 'Dates in Beijing time · Check eligibility, remaining stock and renewal terms on the official site.'
            : '截止日期按北京时间显示 · 资格、库存及续费以官方页面为准。'}{' '}
          <External href={repo + (__PUBLIC_DEMO__ ? '/issues/1' : '/issues/new?template=feedback.yml')}>
            {en ? 'Send feedback' : '反馈体验'}
          </External>{' '}
          {__COUNT_USAGE__ && (
            <button onClick={() => show('privacy')}>{en ? 'Anonymous counts' : '匿名访问统计'}</button>
          )}
          {data.sources.some((s) => !s.ok) && (
            <button onClick={() => setSources(true)}>
              {en ? 'Some checks failed' : '部分来源检查失败'}
            </button>
          )}
        </footer>
      </main>
      {dialog === 'unavailable' ? (
        <Modal title={en ? 'Offer unavailable' : '福利暂不可用'} onClose={() => show(null)}>
          <p>{en
            ? 'This offer has expired or is missing from the latest scan. Close this window to choose another offer.'
            : '这项福利已到期，或最新扫描未找到它。关闭窗口后可查看其他福利。'}</p>
        </Modal>
      ) : dialog === 'privacy' ? (
        <Modal title={en ? 'Anonymous counts' : '匿名访问统计'} onClose={() => show(null)}>
          <p>{en
            ? 'This site counts visible tab sessions and first interactions. A browser timestamp limits trial counting to once in 14 days. These totals are estimates, not verified people.'
            : '站点按标签页会话统计访问。首次搜索、筛选、查看或收藏计为试用，浏览器用本地时间戳在 14 天内去重。统计值仅作估计，不能证明实际人数。'}</p>
          <p>{en
            ? 'The counter stores daily totals only. It receives no visitor ID, search text or bookmarks. Global Privacy Control and Do Not Track disable counting.'
            : '计数器仅保存每天的总数，不记录访客标识、搜索词或收藏。浏览器开启 GPC 或“请勿追踪”时不计数。'}</p>
          <External className="cta" href="/stats.json">{en ? 'View totals' : '查看汇总数据'}</External>
        </Modal>
      ) : dialog === 'subscribe' ? (
        <Modal title={en ? 'Alert settings' : '订阅提醒'} onClose={() => show(null)}>
          {__PUBLIC_DEMO__ && (
            <p>
              {en
                ? 'This demo shows a snapshot. Bookmarks stay in this browser. For hourly alerts, run the tracker locally.'
                : '这里展示的是快照。收藏只保存在当前浏览器，开启每小时提醒需要在本机运行。'}
            </p>
          )}
          <p>
            {en
              ? 'Run npm start on a computer that stays on. New free models, possible deals and deadlines within 48 hours are reported hourly.'
              : '在持续联网的电脑上运行 npm start，每小时检查一次。新增免费模型、待核实公告和 48 小时内的截止提醒会写入本地记录。'}
          </p>
          <p>
            {en
              ? 'Configure SMTP email or a WeCom robot in your local .env file, then restart. This page does not store credentials.'
              : '需要推送时，在本机 .env 设置 SMTP 邮件或企业微信群机器人，保存后重启。此页面不收集密钥。'}
          </p>
          <External className="cta" href={repo + '#notifications'}>
            {en ? 'Setup guide' : '查看配置步骤'}
          </External>
        </Modal>
      ) : (
        dialog && (
          <Modal title={dialog.name[en]} onClose={() => show(null)}>
            <strong>{dialog.benefit[en]}</strong>
            <p>{dialog.rule[en]}</p>
            {dialog.expires && (
              <p>
                {en ? 'Deadline (UTC+8) ' : '截止（北京时间）'}
                {deadlineLabel(dialog.expires)}
              </p>
            )}
            <p>
              {en ? 'Checked ' : '核对日期 '}
              {dialog.reviewed || data.at?.slice(0, 10)} ·{' '}
              <External href={dialog.source}>{en ? 'Source' : '官方依据'}</External>
              {' · '}
              <External href={repo + '/issues/new?template=offer.yml&provider=' + encodeURIComponent(dialog.name[en])}>
                {en ? 'Report a change' : '反馈变更'}
              </External>
            </p>
            <External className="cta" href={dialog.url}>
              {en ? 'Visit official site' : '打开官方入口'}
            </External>
          </Modal>
        )
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
if (__COUNT_USAGE__) countUsage()
