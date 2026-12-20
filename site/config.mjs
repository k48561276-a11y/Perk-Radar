import { homepage } from '../discovery.mjs'
export function siteBase(
  input = process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL
      : homepage),
) {
  const u = new URL(input || homepage)
  if (
    (u.protocol !== 'https:' &&
      !(u.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(u.hostname))) ||
    u.search ||
    u.hash ||
    u.password ||
    u.username ||
    !/^\/[a-zA-Z0-9._\/-]*$/.test(u.pathname)
  ) {
    throw Error('SITE_URL must be a public HTTPS directory or loopback for development')
  }
  return u.href.replace(/\/*$/, '/')
}
