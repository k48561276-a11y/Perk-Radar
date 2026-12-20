import { origin } from './preview.mjs'

// Count at most one view per tab session and one trial per browser in a 14-day window.
// No visitor ID, query, bookmark, referrer or URL is sent in the payload.
export function countUsage() {
  if (location.origin !== origin || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return
  function count(kind, storageKey, windowMs) {
    try {
      const key = 'perks.metrics.' + kind
      const storage = window[storageKey]
      const last = Number(storage.getItem(key))
      if (last && Date.now() - last < windowMs) return
      storage.setItem(key, String(Date.now()))
      fetch('/metrics/' + kind, {
        method: 'POST',
        credentials: 'omit',
        keepalive: true,
        referrerPolicy: 'no-referrer',
      }).catch(() => {})
    } catch {
      // If browser storage is disabled, skip counting.
    }
  }
  const view = () => {
    if (document.visibilityState === 'visible') {
      count('view', 'sessionStorage', Infinity)
      try {
        if (localStorage.getItem('perks.analytics') === 'yes') {
          const last = Number(localStorage.getItem('perks.previousDay'))
          const today = Math.floor((Date.now() + 28800000) / 86400000)
          if (last && today > last && today - last <= 7) engagement('return')
          localStorage.setItem('perks.previousDay', String(today))
        }
      } catch {
        /* optional */
      }
      document.removeEventListener('visibilitychange', view)
    }
  }
  document.addEventListener('visibilitychange', view)
  view()
  const interact = (event) => {
    if (
      !event.isTrusted ||
      !event.target.closest(
        '.claim,.item,.bookmark,.banner a,.filters input,.filters select,input[type=search],select',
      )
    )
      return
    count('trial', 'localStorage', 14 * 86400000)
    for (const type of ['input', 'click']) document.removeEventListener(type, interact)
  }
  for (const type of ['input', 'click']) document.addEventListener(type, interact)
}

export function engagement(kind) {
  try {
    if (
      location.origin !== origin ||
      navigator.globalPrivacyControl ||
      navigator.doNotTrack === '1' ||
      localStorage.getItem('perks.analytics') !== 'yes' ||
      !['return', 'detail', 'share'].includes(kind)
    )
      return
    fetch('/metrics/' + kind, {
      method: 'POST',
      credentials: 'omit',
      keepalive: true,
      referrerPolicy: 'no-referrer',
    }).catch(() => {})
  } catch {
    /* opt out if storage is unavailable */
  }
}
