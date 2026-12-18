import nodemailer from 'nodemailer'

export function channels(env = process.env) {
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
      if (!env.SMTP_USER || !env.SMTP_PASSWORD || !env.MAIL_TO)
        throw Error('Incomplete SMTP settings')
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
  return senders
}

export async function deliver(queue, senders, save) {
  for (const [channel, send] of Object.entries(senders)) {
    const pending = queue[channel] || []
    while (pending.length) {
      let text = '',
        count = 0
      for (const note of pending) {
        const next = note.title + '\n' + note.url + '\n\n'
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
