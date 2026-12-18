import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { defineConfig, mergeConfig } from 'vite'

const consoleBridgeScript = `(() => {
  const source = 'workbook-preview-console'
  const format = (value) => {
    if (typeof value === 'string') return value
    if (value instanceof Error) return value.stack || value.message || String(value)
    if (value && typeof value === 'object') {
      if (value.nodeType === 1 && typeof value.outerHTML === 'string') {
        return value.outerHTML.slice(0, 500)
      }
      try {
        return JSON.stringify(value)
      } catch {
        return Object.prototype.toString.call(value)
      }
    }
    return String(value)
  }
  const send = (level, args) => {
    try {
      window.parent.postMessage({ source, level, args: args.map(format) }, '*')
    } catch {
      // 忽略父页面不可用的情况。
    }
  }
  for (const level of ['log', 'info', 'warn', 'error', 'debug']) {
    const original = console[level]
    console[level] = function (...args) {
      try {
        original.apply(console, args)
      } catch {
        // 保留原始控制台行为，失败也不影响页面。
      }
      send(level, args)
    }
  }
  const originalClear = console.clear
  console.clear = function () {
    try {
      originalClear.apply(console)
    } catch {
      // 忽略。
    }
    send('clear', [])
  }
  window.addEventListener('error', (event) => {
    const error = event.error
    send('error', [
      error && error.stack ? error.stack : event.message || String(error || 'Unknown error'),
    ])
  })
  window.addEventListener('unhandledrejection', (event) => {
    send('error', ['Unhandled rejection: ' + format(event.reason)])
  })
})()`

function workbookConsoleBridge() {
  return {
    name: 'workbook-console-bridge',
    transformIndexHtml(html) {
      return {
        html,
        tags: [
          {
            tag: 'script',
            attrs: { 'data-workbook-console': '' },
            children: consoleBridgeScript,
            injectTo: 'head-prepend',
          },
        ],
      }
    },
  }
}

export default defineConfig(async ({ command, mode }) => {
  const track = process.env.WORKBOOK_PREVIEW_TRACK
  const root = process.env.WORKBOOK_PREVIEW_ROOT
  const configPath = process.env.WORKBOOK_PREVIEW_CONFIG
  if (!track || !root || !configPath) {
    throw new Error('缺少预览配置环境变量')
  }
  const loaded = await import(pathToFileURL(configPath).href)
  const base = typeof loaded.default === 'function'
    ? await loaded.default({ command, mode })
    : loaded.default
  return mergeConfig(base || {}, {
    root: path.resolve(root),
    plugins: [workbookConsoleBridge()],
  })
})
