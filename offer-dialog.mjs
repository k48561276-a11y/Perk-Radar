// Keep only the selection in state. The current list owns the URL and terms.
export function resolveDialog(selection, visibleItems) {
  if (!selection || typeof selection === 'string') return selection
  return visibleItems.find((item) => item.id === selection.id) ?? 'unavailable'
}

// Pages has a directory per language. The local server and single-page demo
// share one path and read the language from the query on reload.
export function dialogURL(current, selection, language, pagesBase) {
  const url = new URL(current)
  if (selection?.id) url.searchParams.set('offer', selection.id)
  else if (url.searchParams.has('offer')) url.searchParams.delete('offer')
  if (language) {
    const base = pagesBase && new URL(pagesBase)
    if (base && base.origin === url.origin) {
      url.pathname = base.pathname + (language === 'zh-CN' ? '' : language.toLowerCase() + '/')
      url.searchParams.delete('lang')
    } else {
      url.searchParams.set('lang', language)
    }
  }
  return url
}
