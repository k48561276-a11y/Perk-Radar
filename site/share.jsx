import React, { useEffect, useRef, useState } from 'react'
import qrcode from 'qrcode-generator'
import { Copy, Download, Share2 } from 'lucide-react'
import { locales, original, tr } from '../locale.mjs'
import { detailURL, repo, timeLabel, terms, rates, equivalents, fxSource } from '../discovery.mjs'

export function saveFile(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}

function draw(canvas, link, title, detail, label) {
  const qr = qrcode(0, 'M')
  qr.addData(link)
  qr.make()
  const ctx = canvas.getContext('2d')
  const w = 1080
  ctx.fillStyle = '#092f2d'
  ctx.fillRect(0, 0, w, 620)
  ctx.fillStyle = '#15524c'
  for (let x = 18; x < w; x += 28) for (let y = 17; y < 620; y += 28) ctx.fillRect(x, y, 2, 2)
  ctx.save()
  ctx.translate(902, 314)
  ctx.strokeStyle = '#196457'
  ctx.lineWidth = 2
  for (let i = 176; i < 520; i += 56) {
    ctx.beginPath()
    ctx.arc(0, 0, i, 0, 2 * Math.PI)
    ctx.stroke()
  }
  ctx.restore()
  ctx.fillStyle = '#61ebc6'
  ctx.font = 'bold 36px system-ui'
  ctx.fillText('Perk Radar', 62, 92)
  ctx.fillRect(62, 134, 68, 5)
  function wrap(s, y, font, step, max) {
    ctx.font = font + ' system-ui'
    let line = '',
      row = 1
    for (const c of s) {
      if (ctx.measureText(line + c).width > 586) {
        if (row === max) {
          line += '…'
          break
        }
        ctx.fillText(line, 62, y)
        y += step
        row++
        line = ''
      }
      line += c
    }
    ctx.fillText(line, 62, y)
  }
  ctx.fillStyle = '#fff'
  wrap(title, 220, 'bold 51px', 62, 2)
  ctx.fillStyle = '#bfeadf'
  wrap(detail, 364, '32px', 48, 3)
  ctx.fillStyle = '#68ebc8'
  ctx.font = '28px system-ui'
  ctx.fillText(label, 62, 552, 946)
  const n = qr.getModuleCount(),
    size = Math.floor(318 / (n + 8))
  const start = Math.round(858 - (size * n) / 2),
    top = Math.round(293 - (size * n) / 2)
  ctx.fillStyle = 'white'
  ctx.fillRect(695, 130, 326, 326)
  ctx.fillStyle = '#06201e'
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++)
      if (qr.isDark(j, i)) ctx.fillRect(start + i * size, top + j * size, size, size)
}

export function Details({ item, lang, zone, money, base, onShare }) {
  const t = (key) => tr(lang, key),
    i = original(lang),
    locale = locales[lang]
  const info = terms(item),
    card = useRef(null),
    [msg, message] = useState('')
  const [open, setOpen] = useState(false)
  const url = detailURL(item, locale, base)
  const price = equivalents(item, money, locale)
  const end = item.expires ? timeLabel(item.expires, locale, zone) + ' · ' + zone : t('unknown')
  const title = item.name[i],
    detail = item.benefit[i]
  const annotation = item.expires ? t('end') + ' · ' + end : t('dates')
  useEffect(() => {
    if (open) draw(card.current, url, title, detail, annotation)
  }, [open, url, title, detail, annotation])
  async function share() {
    message('')
    try {
      if (navigator.share) await navigator.share({ title, text: detail, url })
      else {
        await navigator.clipboard.writeText(url)
        message(t('copied'))
      }
      onShare()
    } catch (err) {
      if (err.name !== 'AbortError') message(url)
    }
  }
  const facts = [
    [
      t('market'),
      info.regions.join(' · ') || (info.excluded.length ? '✕ ' + info.excluded.join(', ') : t('unknown')),
    ],
    [t('age'), info.age ? t('adult') : t('unknown')],
    [t('start'), info.starts || t('unknown')],
    [t('renew'), info.renewal ? t('auto') : t('unknown')],
    [t('end'), end],
    [t('reviewed'), info.review || t('feed')],
  ]
  const missing = facts.filter(([, v]) => v === t('unknown')).map(([label]) => label)
  return (
    <>
      <dl className="facts">
        {facts
          .filter(([, v]) => v !== t('unknown'))
          .map(([a, b]) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        {!!missing.length && (
          <div className="missing">
            <dt>{t('unknown')}</dt>
            <dd>{missing.join(' · ')}</dd>
          </div>
        )}
      </dl>
      {!!price.length && (
        <p>
          {price.join(' · ')}{' '}
          <a href={fxSource} rel="noreferrer" target="_blank">
            {t('fees')} · ECB {rates.date}
          </a>
        </p>
      )}
      <div className="sharetools">
        <button onClick={share}>
          {navigator.share ? <Share2 size={16} /> : <Copy size={16} />}
          {navigator.share ? t('share') : t('copy')}
        </button>
        <button aria-expanded={open} onClick={() => setOpen(!open)}>
          QR · {t('card')}
        </button>
        <a
          href={repo + '/issues/new?template=offer.yml&provider=' + encodeURIComponent(title)}
          rel="noreferrer"
          target="_blank"
        >
          {t('report')}
        </a>
      </div>
      {msg && (
        <p role="status" className="copied">
          {msg}
        </p>
      )}
      {open && (
        <div className="share-card">
          <canvas width="1080" height="620" ref={card} aria-label={title + ' QR'} />
          <a href={url} className="shareurl" target="_blank" rel="noreferrer">
            {url}
          </a>
          <button
            onClick={() =>
              card.current.toBlob((b) => {
                if (b) saveFile(b, 'Perk-Radar-' + item.id.replace(/[^a-zA-Z0-9-]/g, '_') + '.png')
              })
            }
          >
            <Download size={17} />
            {t('card')} · PNG
          </button>
        </div>
      )}
    </>
  )
}
