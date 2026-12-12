#!/usr/bin/env node
/**
 * scripts/dev.mjs —— 开发服务器入口
 *
 * 为什么不用 `vite` 直接起：
 *   本机沙箱禁止带管道的子进程，Vite CLI 启动时会用 esbuild 打包 vite.config.js，
 *   并在依赖预构建时再起 esbuild 子进程，两处都会 spawn EPERM。
 *   这里用 Vite 的编程式 API：内联配置（configFile: false）绕开配置文件打包；
 *   关掉依赖预构建（noDiscovery），让 Vue / Vue Router / Pinia 这些本来就是
 *   ESM 的依赖直接被浏览器按原生模块加载。
 *
 * 支持参数：--port 5175 --strictPort --host 0.0.0.0
 */

import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueFlagsPlugin from './vue-flags-plugin.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const argv = process.argv.slice(2)

function readFlag(name, fallback) {
  const index = argv.indexOf(name)
  if (index >= 0 && argv[index + 1] && !argv[index + 1].startsWith('--')) {
    return argv[index + 1]
  }
  return fallback
}

const port = Number(readFlag('--port', process.env.PORT || 5173))
const strictPort = argv.includes('--strictPort') || argv.includes('--strict-port')
const host = readFlag('--host', '127.0.0.1')

const server = await createServer({
  root,
  mode: 'development',
  configFile: false,
  plugins: [vueFlagsPlugin({ mode: 'development', isBuild: false }), vue()],
  resolve: {
    alias: { '@': resolve(root, 'src') },
  },
  server: {
    port,
    strictPort,
    host,
  },
  optimizeDeps: {
    // 不预构建依赖：没有 esbuild，也不会因为第一次打开页面而卡住
    noDiscovery: true,
    include: [],
  },
})

await server.listen()
server.printUrls()
console.log(`\n  [dev] 打开上面的地址即可；端口 ${port}，strictPort=${strictPort}`)

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    console.log(`\n[dev] 收到 ${signal}，正在关闭服务器…`)
    await server.close()
    process.exit(0)
  })
}
