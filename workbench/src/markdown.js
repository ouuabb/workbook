import { marked } from 'marked'

const ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ESCAPES[char])
}

export function safeLinkHref(value) {
  const raw = String(value ?? '').trim()
  if (!raw) return ''
  try {
    const parsed = new URL(raw)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : ''
  } catch {
    return ''
  }
}

export function renderAnswer(text) {
  const source = String(text ?? '')
  if (!source.trim()) return ''
  const renderer = new marked.Renderer()
  renderer.html = () => ''
  renderer.link = function renderLink({ href, tokens }) {
    const label = this.parser.parseInline(tokens ?? [])
    const safe = safeLinkHref(href)
    if (!safe) return label
    return `<a href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${label}</a>`
  }
  renderer.image = ({ text }) => escapeHtml(text || '')
  try {
    return marked.parse(source, {
      renderer,
      breaks: true,
      gfm: true,
      async: false,
    })
  } catch {
    return `<p>${escapeHtml(source).replaceAll('\n', '<br>')}</p>`
  }
}
