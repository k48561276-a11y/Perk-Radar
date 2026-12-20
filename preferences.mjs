// Validate persisted preferences before using them as arrays or translation indices.
export function readPreference(key, storage, fallback) {
  let value
  try {
    value = JSON.parse((storage ?? localStorage).getItem('perks.v1.' + key))
  } catch {
    // A failed read must not discard in-memory bookmarks.
    if (fallback !== undefined) return fallback
  }
  if (key === 'lang') return Number.isInteger(value) && value>=0 && value<8 ? value : 0
  if (!Array.isArray(value)) return []
  // Keep unavailable models bookmarked so they reappear after a feed recovers.
  return [...new Set(value.filter((id) => typeof id === 'string' && id.trim()))]
}

// Re-read before an edit, even if the other tab's storage event is still queued.
export function changeBookmark(id, add, current, storage) {
  const ids = new Set(storage === null ? current : readPreference('saved', storage, current))
  if (add) ids.add(id)
  else ids.delete(id)
  return [...ids]
}

export function watchPreference(key, update, win = window) {
  const name = 'perks.v1.' + key
  let storage
  try {
    storage = win.localStorage
    const raw = storage.getItem(name)
    const value = readPreference(key, storage)
    update(value)
    // Repair malformed legacy values on load, never on another tab's event.
    const clean = JSON.stringify(value)
    if (raw !== null && raw !== clean && storage.getItem(name) === raw) {
      storage.setItem(name, clean)
    }
  } catch {
    if (!storage) return
  }
  function refresh(event) {
    if (event.storageArea !== storage || (event.key !== name && event.key !== null)) return
    update(readPreference(key, storage))
  }
  win.addEventListener('storage', refresh)
  return () => win.removeEventListener('storage', refresh)
}
