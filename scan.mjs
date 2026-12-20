import { mkdir, readFile, writeFile, rename, open, unlink, stat } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { offers } from './catalog.mjs'
import { feeds, scanSources } from './sources.mjs'
import { update, snapshot } from './events.mjs'
import { channels, deliver } from './notify.mjs'

export async function loadState() {
  try {
    return JSON.parse(await readFile('.state/state.json', 'utf8'))
  } catch (e) {
    if (e.code === 'ENOENT') return {}
    throw e
  }
}

async function run() {
  const previous = await loadState()
  const sources = await scanSources(feeds, previous.feeds)
  for (const source of sources) if (!source.ok) console.warn('Source unavailable', source.name, source.reason)
  const state = update(previous, sources, offers)
  const senders = channels()
  state.queue = previous.queue || {}
  for (const name of Object.keys(senders)) {
    state.queue[name] = [...(state.queue[name] || []), ...state.notices]
  }
  async function save() {
    await writeFile('.state/state.tmp', JSON.stringify(state))
    await rename('.state/state.tmp', '.state/state.json')
  }
  await save()
  console.log(
    JSON.stringify(
      { at: state.at, sources: snapshot(state, offers).sources, alerts: state.notices },
      null,
      2,
    ),
  )
  await deliver(state.queue, senders, save)
  if (sources.every((s) => !s.ok) || Object.keys(senders).some((k) => state.queue[k].length))
    process.exitCode = 1
  return state
}

export async function scan() {
  await mkdir('.state', { recursive: true })
  const lock = '.state/scan.lock'
  const stamp = await stat(lock).catch(() => null)
  if (stamp && Date.now() - stamp.mtimeMs > 1800000) await unlink(lock)
  const handle = await open(lock, 'wx')
  try {
    return await run()
  } finally {
    await handle.close()
    await unlink(lock)
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await scan()
