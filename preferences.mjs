// Validate persisted preferences before using them as arrays or translation indices.
export function readPreference(key, storage) {
  let value
  try {
    value = JSON.parse((storage ?? localStorage).getItem('perks.v1.' + key))
  } catch {
    // Some file viewers and private browser sessions disable localStorage.
  }
  if (key === 'lang') return value === 1 ? 1 : 0
  if (!Array.isArray(value)) return []
  // Keep unavailable models bookmarked so they reappear after a feed recovers.
  return [...new Set(value.filter((id) => typeof id === 'string' && id.trim()))]
}
