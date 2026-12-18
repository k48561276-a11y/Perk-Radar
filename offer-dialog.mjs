// Keep only the selection in state. The current list owns the URL and terms.
export function resolveDialog(selection, visibleItems) {
  if (!selection || typeof selection === 'string') return selection
  return visibleItems.find((item) => item.id === selection.id) ?? 'unavailable'
}
