#!/usr/bin/env node
/**
 * scripts/preview.mjs —— 预览构建产物（dist）
 *
 * 和 dev/build 同样的原因：`vite preview` 启动时也会先打包 vite.config.js，
 * 这里改用编程式 API 并内联配置。只做静态文件服务，不涉及构建。
 *
 * 用法：node --require ./scripts/preload.cjs scripts/preview.mjs --port 4173
 */

import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { preview } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const argv = process.argv.slice(2)

function readFlag(name, fallback) {
  const index = argv.indexOf(name)
  return index >= 0 && argv[index + 1] && !argv[index + 1].startsWith('--') ? argv[index + 1] : fallback
}

const port = Number(readFlag('--port', process.env.PORT || 4173))
const strictPort = argv.includes('--strictPort') || argv.includes('--strict-port')

const server = await preview({
  root,
  configFile: false,
  preview: { port, strictPort, host: readFlag('--host', '127.0.0.1') },
})

server.printUrls()
