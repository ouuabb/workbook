export function historyStorageKey(exercise) {
  return `workbook-workbench:coach:${String(exercise?.track || '')}/${String(exercise?.slug || '')}`
}

export function normalizeStoredHistory(value) {
  if (!Array.isArray(value)) return []
  return value
    .filter(
      (item) =>
        item &&
        typeof item === 'object' &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.text === 'string',
    )
    .slice(-50)
    .map((item, index) => ({
      id: Number.isInteger(item.id) ? item.id : index + 1,
      role: item.role,
      text: item.text,
      ...(Array.isArray(item.sources)
        ? { sources: item.sources.filter((source) => source && typeof source === 'object') }
        : {}),
      ...(Array.isArray(item.warnings) ? { warnings: item.warnings.map(String) } : {}),
      ...(Array.isArray(item.suggestions)
        ? { suggestions: item.suggestions.map(String).slice(0, 3) }
        : {}),
    }))
}

export function loadCoachHistory(storage, key) {
  if (!storage || !key) return []
  try {
    return normalizeStoredHistory(JSON.parse(storage.getItem(key) || '[]'))
  } catch {
    return []
  }
}

export function saveCoachHistory(storage, key, messages) {
  if (!storage || !key) return
  try {
    const list = Array.isArray(messages) ? messages : []
    storage.setItem(key, JSON.stringify(list.slice(-50)))
  } catch {
    // 存储不可用或已满时忽略，不影响当前会话。
  }
}

export function buildRequestHistory(messages, limit = 6) {
  return (Array.isArray(messages) ? messages : [])
    .filter(
      (message) =>
        (message?.role === 'user' || message?.role === 'assistant') &&
        String(message?.text || '').trim(),
    )
    .slice(-limit)
    .map((message) => ({ role: message.role, content: message.text }))
}
