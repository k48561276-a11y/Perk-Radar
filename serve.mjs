import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { scan, loadState } from './scan.mjs'
import { snapshot } from './events.mjs'
import { offers } from './catalog.mjs'

await import('./build.mjs')
const port = Number(process.env.RADAR_PORT || 4173)
createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (req.method !== 'GET' || !['localhost:' + port, '127.0.0.1:' + port].includes(req.headers.host))
    return res.writeHead(403).end()
  try {
    if (req.url === '/radar.json') {
      const state = await loadState()
      if (!state.at) return res.writeHead(503).end()
      res.setHeader('Content-Type', 'application/json')
      return res.end(JSON.stringify(snapshot(state, offers)))
    }
    if (req.url !== '/') return res.writeHead(404).end()
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.end(await readFile('dist/index.html'))
  } catch {
    res.writeHead(500).end()
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
async function cycle() {
  try {
    await scan()
  } catch (e) {
    console.error('Scan failed:', e.code || e.name)
  }
}
setInterval(cycle, 3600000)
await cycle()
