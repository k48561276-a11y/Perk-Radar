import nodemailer from 'nodemailer'

export function channels(env = process.env, request = fetch) {
  const senders = {}
  if (env.WECOM_WEBHOOK)
    senders.wecom = async (text) => {
      const dest = new URL(env.WECOM_WEBHOOK)
      if (dest.origin !== 'https://qyapi.weixin.qq.com' || dest.pathname !== '/cgi-bin/webhook/send')
        throw Error('Invalid webhook')
      const response = await fetch(dest, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(12000),
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ msgtype: 'text', text: { content: text } }),
      })
      if (!response.ok || (await response.json()).errcode !== 0) throw Error('Delivery failed')
    }
  if (env.SMTP_HOST)
    senders.mail = async (text) => {
      if (!env.SMTP_USER || !env.SMTP_PASSWORD || !env.MAIL_TO) throw Error('Incomplete SMTP settings')
      const port = Number(env.SMTP_PORT || 465)
      const client = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port,
        secure: port === 465,
        requireTLS: true,
        connectionTimeout: 12000,
        socketTimeout: 20000,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
        disableFileAccess: true,
        disableUrlAccess: true,
      })
      await client.sendMail({
        from: env.SMTP_USER,
        to: env.MAIL_TO,
        subject: 'Perk Radar · AI 福利提醒',
        text,
      })
    }
  if (env.RADAR_WEBHOOK)
    senders.webhook = async (text) => {
      const url = new URL(env.RADAR_WEBHOOK)
      if (url.protocol !== 'https:' || url.username || url.password) throw Error('Invalid destination')
      const response = await request(url, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(12000),
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      if (!response.ok) throw Error('Delivery failed')
    }
  return senders
}

// Keep the URL intact and shorten only the title, at a Unicode code point boundary.
function formatNotice(note) {
  const suffix = '\n' + note.url + '\n\n'
  if (Buffer.byteLength(note.title + suffix) <= 1900) return note.title + suffix
  const tail = Buffer.byteLength(suffix) <= 1800 ? suffix : '\n链接过长，请查看本地看板。\n\n'
  let budget = 1900 - Buffer.byteLength('…' + tail)
  let title = ''
  for (const char of note.title) {
    budget -= Buffer.byteLength(char)
    if (budget < 0) break
    title += char
  }
  return title + '…' + tail
}

export async function deliver(queue, senders, save) {
  for (const [channel, send] of Object.entries(senders)) {
    const pending = queue[channel] || []
    while (pending.length) {
      let text = '',
        count = 0
      for (const note of pending) {
        const next = formatNotice(note)
        if (Buffer.byteLength(text + next) > 1900) break
        text += next
        count++
      }
      if (!count) break
      try {
        await send(text)
      } catch {
        console.error(channel + ' delivery failed. Will retry on next scan.')
        break
      }
      pending.splice(0, count)
      await save()
    }
  }
}
