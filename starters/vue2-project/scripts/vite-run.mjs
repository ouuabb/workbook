/*
 * 本文件教什么：
 *   当本机限制 Node 的 child_process（沙箱/公司电脑禁止 spawn）时，如何不依赖
 *   Vite CLI 的配置打包与 esbuild，直接调用 Vite 的 JavaScript API 完成构建和开发服务器。
 *   ——这是环境适配层，不是业务逻辑；正常电脑仍可直接用 `npx vite build`。
 * API / 语法最小用法：
 *   const { build, createServer } = await import('vite')
 *   await build({ ...userConfig, configFile: false, esbuild: false })
 *   const server = await createServer({ ...userConfig, configFile: false, optimizeDeps: { noDiscovery: true } })
 * 在数据流里起什么作用：
 *   package.json 的 dev/build 指向本文件：先给 child_process 打补丁（Vite 在 Windows
 *   会执行 `net use` 探测网络盘），再读取 vite.config.js，最后把配置对象直接交给 Vite。
 *   这样跳过了 Vite CLI 用 esbuild 打包配置文件的步骤，也跳过了 esbuild 的二进制服务。
 * 常见错误：
 *   1. 直接用 `vite build` 仍会走 CLI → 配置打包 → spawn EPERM，这是本文件存在的原因；
 *   2. build 里忘了 `esbuild: false`，Vue 运行时的 `process.env.NODE_ENV` 会触发 esbuild；
 *   3. 忘了 `optimizeDeps.noDiscovery`，dev 启动时依赖预构建仍会拉起 esbuild。
 * 相关文件：
 *   package.json（scripts 指向这里）、vite.config.js（被本文件直接 import）、index.html。
 * 阅读顺序：
 *   先读 package.json 的 scripts，再读本文件，最后读 vite.config.js。
 */

import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const require = createRequire(import.meta.url)
const childProcess = require('node:child_process')

/*
 * Vite 5 在 Windows 上第一次做 realpath 时会执行 `exec("net use")` 收集网络盘映射。
 * 本机沙箱禁止 Node spawn，导致构建刚开始就 EPERM。`net use` 只是可选的优化：
 * 失败时 Vite 本来就会退化为 fs.realpathSync.native，所以这里直接给一个空结果。
 * 注意：补丁必须在 import('vite') 之前执行，否则 ESM 已经拿到原始 exec。
 */
const realExec = childProcess.exec
const realExecFile = childProcess.execFile

function isEmptyNetUse(command) {
  return typeof command === 'string' && command.trim() === 'net use'
}

childProcess.exec = function patchedExec(command, options, callback) {
  if (isEmptyNetUse(command)) {
    const done = typeof options === 'function' ? options : callback
    // 异步回调，保持与真实 child_process.exec 相同的调用时序。
    if (done) queueMicrotask(() => done(null, '', ''))
    return { on() {}, kill() {} }
  }
  return realExec.apply(this, arguments)
}

childProcess.execFile = function patchedExecFile(file, args, options, callback) {
  if (file === 'net' || file === 'net.exe') {
    const done = typeof options === 'function' ? options : callback
    if (done) queueMicrotask(() => done(null, '', ''))
    return { on() {}, kill() {} }
  }
  return realExecFile.apply(this, arguments)
}

const mode = process.argv[2] === 'dev' ? 'serve' : 'build'
const command = mode === 'serve' ? 'serve' : 'build'
const cliArgs = process.argv.slice(3)

function readFlag(name, fallback) {
  const index = cliArgs.indexOf(name)
  if (index === -1 || index === cliArgs.length - 1) return fallback
  return cliArgs[index + 1]
}

const portFlag = Number(readFlag('--port', '0'))
const hostFlag = readFlag('--host', '')

const configUrl = pathToFileURL(resolve(process.cwd(), 'vite.config.js')).href
const configModule = await import(configUrl)
const exported = configModule.default

// vite.config.js 可能导出对象，也可能导出 defineConfig(({ command }) => ({...})) 函数。
const userConfig =
  typeof exported === 'function'
    ? await exported({ command, mode, isSsrBuild: false, isPreview: false })
    : exported

const vite = await import('vite')

if (mode === 'serve') {
  const serverConfig = userConfig.server || {}
  const server = await vite.createServer({
    ...userConfig,
    configFile: false,
    root: process.cwd(),
    // 关闭 esbuild 转换；项目只写标准 ES2015+，浏览器可直接执行。
    esbuild: false,
    // 关闭依赖预构建：本机不能 spawn esbuild，浏览器直接从 node_modules 取 ESM。
    optimizeDeps: { noDiscovery: true, include: [] },
    server: {
      ...serverConfig,
      host: hostFlag || serverConfig.host || '127.0.0.1',
      port: Number.isFinite(portFlag) && portFlag > 0 ? portFlag : serverConfig.port || 5177,
      strictPort: cliArgs.includes('--strictPort') || Boolean(serverConfig.strictPort)
    },
    logLevel: 'info'
  })
  await server.listen()
  server.printUrls()
} else {
  await vite.build({
    ...userConfig,
    configFile: false,
    root: process.cwd(),
    esbuild: false,
    build: {
      ...(userConfig.build || {}),
      // 不用 esbuild 压缩，产物稍大但可读，也避免调用二进制。
      minify: false,
      target: 'esnext'
    },
    logLevel: 'info'
  })
}
