function isCjkLike(code) {
  return (
    (code >= 0x2e80 && code <= 0x9fff) ||
    (code >= 0xac00 && code <= 0xd7af) ||
    (code >= 0xf900 && code <= 0xfaff) ||
    (code >= 0xfe30 && code <= 0xfe4f) ||
    (code >= 0xff00 && code <= 0xffef) ||
    (code >= 0x20000 && code <= 0x2fa1f)
  )
}

/**
 * Conservative token estimate: CJK/full-width characters count as one token,
 * other characters as roughly four per token.
 */
export function estimateTextTokens(text) {
  const value = String(text ?? '')
  if (!value) return 0
  let cjk = 0
  let other = 0
  for (const char of value) {
    if (isCjkLike(char.codePointAt(0))) cjk += 1
    else other += 1
  }
  return cjk + Math.ceil(other / 4)
}

export function clipToTokens(text, tokenBudget) {
  const value = String(text ?? '')
  const budget = Number.isFinite(tokenBudget) ? Math.floor(tokenBudget) : 0
  if (budget <= 0) return ''
  if (estimateTextTokens(value) <= budget) return value
  const chars = Array.from(value)
  const marker = `\n…（已截断，原长 ${chars.length} 字符）`
  if (estimateTextTokens(marker) >= budget) {
    return chars.slice(0, Math.max(0, budget - 1)).join('')
  }
  let low = 0
  let high = chars.length
  while (low < high) {
    const mid = Math.ceil((low + high) / 2)
    const candidate = chars.slice(0, mid).join('') + marker
    if (estimateTextTokens(candidate) <= budget) low = mid
    else high = mid - 1
  }
  return chars.slice(0, low).join('') + (low > 0 ? marker : '')
}
