#!/usr/bin/env node
import http from 'node:http'
import fs from 'node:fs/promises'
import { createReadStream, existsSync } from 'node:fs'
import path from 'node:path'
import net from 'node:net'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { loadCoachConfig, coachStatus } from './coach/config.mjs'
import { createZxClient } from './coach/zx.mjs'
import { askCoach, COACH_LIMITS } from './coach/coach.mjs'
import { createModelClient } from './coach/model.mjs'
import { getState, updateState } from './coach/state.mjs'

const workbenchDir = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(workbenchDir, '..')
const manifestPath = path.join(repoRoot, 'manifest', 'exercises.json')
const uiDir = path.join(workbenchDir, 'dist')
const coachZxCache = new Map()

const TRACKS = [
  { id: 'vue3-nav', title: 'Vue 3 导航卡' },
  { id: 'vue3-core', title: 'Vue 3 细节卡' },
  { id: 'vue3-recitation', title: 'Vue 3 背诵卡' },
  { id: 'vue-router4', title: 'Vue Router 4' },
  { id: 'pinia', title: 'Pinia' },
  { id: 'vue2-core', title: 'Vue 2 核心' },
  { id: 'vue-router3', title: 'Vue Router 3' },
  { id: 'vuex', title: 'Vuex' },
  { id: 'javascript', title: 'JavaScript' },
]
const trackTitle = new Map(TRACKS.map((track) => [track.id, track.title]))
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
}

const argv = process.argv.slice(2)
function argValue(name) {
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === name && argv[i + 1]) return argv[i + 1]
    if (argv[i].startsWith(`${name}=`)) return argv[i].slice(name.length + 1)
  }
  return ''
}
const port = Number(argValue('--port') || process.env.WORKBENCH_PORT || 6173)
const host = argValue('--host') || process.env.WORKBENCH_HOST || '127.0.0.1'
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error(`工作台端口不合法：${port}`)
  process.exit(1)
}

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function readManifest() {
  return JSON.parse(await fs.readFile(manifestPath, 'utf8'))
}

function activeExercises(manifest) {
  return manifest.exercises
    .filter((entry) => entry.status === 'active')
    .sort((a, b) => a.order - b.order)
}

function exerciseDir(entry) {
  return path.join(repoRoot, 'tracks', entry.track, 'stages', entry.stage, entry.dir || entry.slug)
}

function findExercise(manifest, track, slug) {
  const entry = activeExercises(manifest).find((item) => item.track === track && item.slug === slug)
  if (!entry) throw new HttpError(404, `找不到练习：${track}/${slug}`)
  return entry
}

function publicEntry(entry) {
  return {
    cardNumber: entry.cardNumber,
    cardTitle: entry.cardTitle,
    slug: entry.slug,
    track: entry.track,
    trackTitle: trackTitle.get(entry.track) || entry.track,
    stage: entry.stage,
    order: entry.order,
  }
}

function isEditableFile(rel) {
  if (rel === 'index.html' || rel === '理解题.md') return true
  if (!rel.startsWith('src/')) return false
  return rel.split('/').every((part) => part && part !== '.' && part !== '..')
}

function normalizeRel(input) {
  const rel = String(input || '').replaceAll('\\', '/').replace(/^\/+/, '')
  if (!rel || rel.includes('\0')) return ''
  const parts = rel.split('/')
  if (parts.some((part) => part === '' || part === '.' || part === '..')) return ''
  return parts.join('/')
}

async function readText(filePath) {
  try {
    return await fs.readFile(filePath, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return ''
    throw error
  }
}

async function collectFiles(dir, base, out) {
  let entries
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch (error) {
    if (error.code === 'ENOENT') return
    throw error
  }
  entries.sort((a, b) => a.name.localeCompare(b.name))
  for (const item of entries) {
    if (item.name.startsWith('.') || item.name === 'node_modules' || item.name === 'dist') continue
    const rel = base ? `${base}/${item.name}` : item.name
    const fullPath = path.join(dir, item.name)
    if (item.isDirectory()) {
      await collectFiles(fullPath, rel, out)
    } else if (item.isFile() && isEditableFile(rel)) {
      out.push({ path: rel, content: await fs.readFile(fullPath, 'utf8') })
    }
  }
}

function pickDefaultFile(list) {
  for (const name of ['src/App.vue', 'src/main.js', 'src/main.ts', 'index.html']) {
    if (list.some((file) => file.path === name)) return name
  }
  return list[0]?.path || ''
}

async function readExerciseBundle(entry) {
  const dir = exerciseDir(entry)
  const docs = {
    readme: await readText(path.join(dir, 'README.md')),
    understanding: await readText(path.join(dir, '理解题.md')),
    knowledge: await readText(path.join(dir, '知识索引.md')),
    acceptance: await readText(path.join(repoRoot, 'acceptance', entry.track, `${entry.slug}.md`)),
  }
  const files = [{ path: 'index.html', content: await readText(path.join(dir, 'index.html')) }]
  const srcFiles = []
  await collectFiles(path.join(dir, 'src'), 'src', srcFiles)
  files.push(...srcFiles)
  files.push({ path: '理解题.md', content: docs.understanding })
  return { dir, docs, files }
}

function childEnv() {
  const env = { ...process.env }
  for (const name of ['WORKBENCH_LLM_API_KEY', 'WORKBENCH_ZX_API_KEY', 'DEEPSEEK_API_KEY']) {
    delete env[name]
  }
  return env
}

function runCommand(command, args, { cwd, timeoutMs = 180000, maxLog = 6000 } = {}) {
  return new Promise((resolve) => {
    let output = ''
    let settled = false
    let child
    try {
      child = spawn(command, args, {
        cwd,
        env: childEnv(),
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
        detached: process.platform !== 'win32',
      })
    } catch (error) {
      resolve({ ok: false, log: String(error?.message || error) })
      return
    }
    const append = (chunk) => {
      output = `${output}${chunk}`.slice(-maxLog)
    }
    child.stdout?.on('data', append)
    child.stderr?.on('data', append)
    function finish(ok) {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve({ ok, log: output.trim() })
    }
    const timer = setTimeout(() => {
      output = `${output}\n命令执行超时`.slice(-maxLog)
      if (process.platform === 'win32') {
        try {
          const killer = spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
            stdio: 'ignore',
          })
          killer.once('error', () => {
            try {
              child.kill('SIGKILL')
            } catch {
              // 进程已经退出。
            }
          })
        } catch {
          try {
            child.kill('SIGKILL')
          } catch {
            // 进程已经退出。
          }
        }
      } else {
        try {
          process.kill(-child.pid, 'SIGKILL')
        } catch {
          try {
            child.kill('SIGKILL')
          } catch {
            // 进程已经退出。
          }
        }
      }
      finish(false)
    }, timeoutMs)
    child.once('error', (error) => {
      output = `${output}\n${error.message}`.slice(-maxLog)
      finish(false)
    })
    child.once('exit', (code) => finish(code === 0))
  })
}

function getViteBin(entry) {
  return path.join(repoRoot, 'tracks', entry.track, 'node_modules', 'vite', 'bin', 'vite.js')
}

function getViteConfig(entry) {
  return path.join(repoRoot, 'tracks', entry.track, 'vite.config.mjs')
}

let preview = null
let previewQueue = Promise.resolve().then(() => undefined)

function withPreviewLock(task) {
  const next = previewQueue.then(task, task)
  previewQueue = next.catch(() => undefined)
  return next
}

function isPortFree(value) {
  return new Promise((resolve) => {
    const tester = net.createServer()
    tester.unref()
    tester.once('error', () => resolve(false))
    tester.listen(value, '127.0.0.1', () => {
      tester.close(() => resolve(true))
    })
  })
}

async function findFreePort(start) {
  for (let value = start; value < start + 60; value += 1) {
    if (await isPortFree(value)) return value
  }
  throw new HttpError(503, '没有可用的预览端口')
}

function killPreviewProcess(child) {
  return new Promise((resolve) => {
    if (!child || child.exitCode !== null) {
      resolve()
      return
    }
    let settled = false
    const finish = () => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve()
    }
    const timer = setTimeout(finish, 2500)
    child.once('exit', finish)
    if (process.platform === 'win32') {
      const killer = spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
      killer.once('error', () => {
        try {
          child.kill()
        } catch {
          finish()
        }
      })
      killer.once('exit', () => {
        // 给 exit 事件一点时间，超时由 timer 兜底。
      })
    } else {
      child.kill('SIGTERM')
      setTimeout(() => {
        if (child.exitCode === null) {
          try {
            child.kill('SIGKILL')
          } catch {
            // 进程已经退出。
          }
        }
      }, 1000).unref()
    }
  })
}

async function stopPreviewLocked() {
  if (!preview) return
  const old = preview
  preview = null
  await killPreviewProcess(old.child)
}

async function startPreviewLocked(entry) {
  await stopPreviewLocked()
  const viteBin = getViteBin(entry)
  const trackConfigFile = getViteConfig(entry)
  const previewConfigFile = path.join(workbenchDir, 'preview-config.mjs')
  if (!existsSync(viteBin)) {
    throw new HttpError(409, `该练习所在线路尚未安装依赖，请先执行：npm install --prefix tracks/${entry.track}`)
  }
  const dir = exerciseDir(entry)
  if (!existsSync(path.join(dir, 'index.html'))) {
    throw new HttpError(404, `练习目录缺少 index.html：${path.relative(repoRoot, dir)}`)
  }

  const previewPort = await findFreePort(5280)
  const child = spawn(
    process.execPath,
    [viteBin, dir, '--config', previewConfigFile, '--host', '127.0.0.1', '--port', String(previewPort), '--strictPort'],
    {
      cwd: path.join(repoRoot, 'tracks', entry.track),
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...childEnv(),
        WORKBOOK_PREVIEW_TRACK: entry.track,
        WORKBOOK_PREVIEW_ROOT: dir,
        WORKBOOK_PREVIEW_CONFIG: trackConfigFile,
      },
    },
  )
  let logs = ''
  const appendLog = (chunk) => {
    logs = `${logs}${chunk}`.slice(-6000)
    if (preview?.child === child) preview.logs = logs
  }
  child.stdout.on('data', appendLog)
  child.stderr.on('data', appendLog)
  child.once('exit', () => {
    if (preview?.child === child) preview = null
  })

  let ready = false
  const startedAt = Date.now()
  while (Date.now() - startedAt < 25000) {
    if (child.exitCode !== null) break
    try {
      const response = await fetch(`http://127.0.0.1:${previewPort}/`, {
        signal: AbortSignal.timeout(1000),
      })
      if (response.ok) {
        ready = true
        break
      }
    } catch {
      // Vite 还在启动。
    }
    await sleep(250)
  }

  if (!ready) {
    await killPreviewProcess(child)
    throw new HttpError(500, `预览启动失败。\n${logs.trim() || 'Vite 没有在 25 秒内就绪。'}`)
  }

  preview = {
    child,
    port: previewPort,
    url: `http://127.0.0.1:${previewPort}/`,
    track: entry.track,
    slug: entry.slug,
    logs,
  }
  return { url: preview.url, port: preview.port }
}

async function readJsonBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > 1024 * 1024) throw new HttpError(413, '请求体超过 1MB')
    chunks.push(chunk)
  }
  try {
    const value = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new HttpError(400, '请求体必须是 JSON 对象')
    }
    return value
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw new HttpError(400, '请求体必须是合法 JSON')
  }
}

function sendJson(res, status, value) {
  const body = JSON.stringify(value)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  })
  res.end(body)
}

function sendText(res, status, text) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(text)
}

function originAllowed(req) {
  const origin = req.headers.origin
  if (!origin) return true
  try {
    return new URL(origin).host === req.headers.host
  } catch {
    return false
  }
}

async function prepareCoachAsk(body, signal) {
  const manifest = await readManifest()
  const entry = findExercise(manifest, body.track || '', body.slug || '')
  const config = await loadCoachConfig()
  const status = coachStatus(config)
  if (!status.ready) {
    throw new HttpError(
      503,
      `讲解功能尚未配置：缺少 ${status.missing.join('、')}。请在 ${status.configPath} 中配置 model 与 zx，或设置对应环境变量（见 workbench/README.md）。`,
    )
  }
  const question = typeof body.question === 'string' ? body.question.trim() : ''
  if (!question) throw new HttpError(400, '问题不能为空')
  const clientLogs = Array.isArray(body.consoleLogs)
    ? body.consoleLogs.slice(-40).map((log) => ({
        level: String(log?.level || 'log').slice(0, 20),
        text: String(log?.text ?? '').slice(0, 2000),
      }))
    : []
  const bundle = await readExerciseBundle(entry)
  const requestedFile = normalizeRel(body.activeFile)
  const activeFile = bundle.files.some((file) => file.path === requestedFile)
    ? requestedFile
    : pickDefaultFile(bundle.files)
  const history = Array.isArray(body.history)
    ? body.history
        .slice(-COACH_LIMITS.maxHistoryMessages)
        .map((item) => ({
          role: item?.role === 'assistant' ? 'assistant' : 'user',
          content: typeof item?.content === 'string' ? item.content.slice(0, COACH_LIMITS.historyChars) : '',
        }))
        .filter((item) => item.content.trim() !== '')
    : []
  const state = await getState()
  const key = `${entry.track}/${entry.slug}`
  const progress = state.progress[key] || 'todo'
  const flowStep = state.flows[key]?.step || 'read'
  const serverLogs =
    preview && preview.track === entry.track && preview.slug === entry.slug ? preview.logs || '' : ''
  return {
    manifest,
    entry,
    docs: bundle.docs,
    files: bundle.files,
    activeFile,
    clientLogs,
    serverLogs,
    progress,
    flowStep,
    question,
    history,
    signal,
    contextWindow: config.model.contextWindow,
    maxOutputTokens: config.model.maxTokens,
    verifyGrounding: config.model.groundingCheck !== false,
    zx: createZxClient(config.zx, { signal, cache: coachZxCache }),
    callModel: createModelClient(config.model),
  }
}

async function handleApi(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD' && !originAllowed(req)) {
    throw new HttpError(403, '拒绝跨站请求')
  }

  if (req.method === 'GET' && url.pathname === '/api/exercises') {
    const manifest = await readManifest()
    const exercises = activeExercises(manifest).map(publicEntry)
    const tracks = TRACKS.map((track) => ({
      ...track,
      count: exercises.filter((entry) => entry.track === track.id).length,
    }))
    sendJson(res, 200, { tracks, exercises })
    return
  }

  if (req.method === 'GET' && url.pathname === '/api/exercise') {
    const manifest = await readManifest()
    const entry = findExercise(manifest, url.searchParams.get('track') || '', url.searchParams.get('slug') || '')
    const dir = exerciseDir(entry)
    const { docs, files } = await readExerciseBundle(entry)
    sendJson(res, 200, {
      exercise: {
        ...publicEntry(entry),
        cardUrl: `${manifest.cardBaseUrl}/${entry.cardRid}`,
        repoPath: path.relative(repoRoot, dir).split(path.sep).join('/'),
      },
      docs,
      files,
      previewReady: existsSync(getViteBin(entry)),
    })
    return
  }

  if (req.method === 'PUT' && url.pathname === '/api/file') {
    const body = await readJsonBody(req)
    const manifest = await readManifest()
    const entry = findExercise(manifest, body.track || '', body.slug || '')
    const rel = normalizeRel(body.file)
    if (!isEditableFile(rel)) throw new HttpError(400, '只能编辑当前练习的 index.html、理解题.md 和 src/ 下的文件')
    const dir = exerciseDir(entry)
    const target = path.resolve(dir, rel)
    if (!target.startsWith(`${path.resolve(dir)}${path.sep}`)) throw new HttpError(400, '文件路径越界')
    if (typeof body.content !== 'string') throw new HttpError(400, 'content 必须是字符串')
    if (Buffer.byteLength(body.content) > 512 * 1024) throw new HttpError(413, '文件内容超过 512KB')
    const stat = await fs.stat(target).catch(() => null)
    if (!stat || !stat.isFile()) throw new HttpError(404, `文件不存在：${rel}`)
    await fs.writeFile(target, body.content, 'utf8')
    sendJson(res, 200, { ok: true, file: rel })
    return
  }

  if (req.method === 'POST' && url.pathname === '/api/preview') {
    const body = await readJsonBody(req)
    const manifest = await readManifest()
    const entry = findExercise(manifest, body.track || '', body.slug || '')
    const started = await withPreviewLock(() => startPreviewLocked(entry))
    sendJson(res, 200, started)
    return
  }

  if (req.method === 'POST' && url.pathname === '/api/preview/stop') {
    await withPreviewLock(() => stopPreviewLocked())
    sendJson(res, 200, { ok: true })
    return
  }

  if (req.method === 'GET' && url.pathname === '/api/coach/status') {
    const config = await loadCoachConfig()
    sendJson(res, 200, { ...coachStatus(config), limits: COACH_LIMITS })
    return
  }

  if (
    req.method === 'POST' &&
    (url.pathname === '/api/coach/ask' || url.pathname === '/api/coach/ask/stream')
  ) {
    const body = await readJsonBody(req)
    const stream = url.pathname === '/api/coach/ask/stream'
    const abort = stream ? new AbortController() : null
    const signal = abort?.signal
    const prepared = await prepareCoachAsk(body, signal)
    if (!stream) {
      sendJson(res, 200, await askCoach(prepared))
      return
    }

    res.writeHead(200, {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no',
    })
    res.flushHeaders?.()
    const send = (event) => {
      if (res.writableEnded || res.destroyed) return
      try {
        res.write(`${JSON.stringify(event)}\n`)
      } catch {
        abort.abort()
      }
    }
    const onClose = () => {
      if (!res.writableEnded) abort.abort()
    }
    req.on('aborted', onClose)
    res.on('close', onClose)
    try {
      const result = await askCoach({ ...prepared, onEvent: send, signal })
      send({ type: 'result', result })
    } catch (error) {
      if (!abort.signal.aborted) {
        send({ type: 'error', error: error?.message || '讲解失败' })
      }
    } finally {
      req.off('aborted', onClose)
      res.off('close', onClose)
      if (!res.writableEnded && !res.destroyed) res.end()
    }
    return
  }

  if (req.method === 'GET' && url.pathname === '/api/progress') {
    sendJson(res, 200, await getState())
    return
  }

  if (req.method === 'PUT' && url.pathname === '/api/progress') {
    const body = await readJsonBody(req)
    if (body.progress === undefined && body.flows === undefined) {
      throw new HttpError(400, '需要提供 progress 或 flows')
    }
    const patch = {}
    if (body.progress !== undefined) patch.progress = body.progress
    if (body.flows !== undefined) patch.flows = body.flows
    sendJson(res, 200, await updateState(patch))
    return
  }

  if (req.method === 'POST' && url.pathname === '/api/exercise/prepare') {
    const body = await readJsonBody(req)
    const manifest = await readManifest()
    const entry = findExercise(manifest, body.track || '', body.slug || '')
    const result = await withPreviewLock(async () => {
      let installed = false
      let installLog = ''
      if (!existsSync(getViteBin(entry))) {
        const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
        const run = await runCommand(npm, [
          'install',
          '--prefix',
          path.join(repoRoot, 'tracks', entry.track),
          '--no-audit',
          '--no-fund',
        ])
        installLog = run.log
        if (!run.ok) {
          throw new HttpError(500, `该线路依赖安装失败：\n${run.log || 'npm install 未成功'}`)
        }
        installed = true
        if (!existsSync(getViteBin(entry))) {
          throw new HttpError(
            500,
            `依赖安装命令已结束，但仍找不到 vite：tracks/${entry.track}/node_modules/vite/bin/vite.js`,
          )
        }
      }
      const previewStarted = await startPreviewLocked(entry)
      const bundle = await readExerciseBundle(entry)
      const todoFiles = bundle.files
        .filter((file) => /TODO/.test(file.content))
        .map((file) => file.path)
      const state = await getState()
      const key = `${entry.track}/${entry.slug}`
      const current = state.progress[key] || 'todo'
      const next = await updateState({
        progress: { [key]: current === 'done' ? 'done' : 'doing' },
        flows: { [key]: { step: 'code' } },
      })
      return {
        installed,
        installLog: installLog.slice(-4000),
        preview: previewStarted,
        todoFiles,
        activeFile: todoFiles[0] || pickDefaultFile(bundle.files),
        state: next,
      }
    })
    sendJson(res, 200, result)
    return
  }

  throw new HttpError(404, '接口不存在')
}

async function serveStatic(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendText(res, 405, 'Method Not Allowed')
    return
  }
  if (!existsSync(path.join(uiDir, 'index.html'))) {
    sendText(res, 500, '工作台界面尚未构建。请先在仓库根目录执行 npm run workbench:build')
    return
  }
  if (url.pathname === '/favicon.ico') {
    res.writeHead(204)
    res.end()
    return
  }
  let relative
  try {
    relative = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname)
  } catch {
    sendText(res, 400, 'Bad Request')
    return
  }
  const target = path.resolve(uiDir, `.${relative}`)
  if (!target.startsWith(`${path.resolve(uiDir)}${path.sep}`) && target !== path.resolve(uiDir, 'index.html')) {
    sendText(res, 403, 'Forbidden')
    return
  }
  let stat
  try {
    stat = await fs.stat(target)
  } catch {
    sendText(res, 404, 'Not Found')
    return
  }
  if (!stat.isFile()) {
    sendText(res, 404, 'Not Found')
    return
  }
  const ext = path.extname(target).toLowerCase()
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': stat.size,
    'Cache-Control': path.basename(target) === 'index.html' ? 'no-store' : 'public, max-age=3600',
  })
  if (req.method === 'HEAD') {
    res.end()
    return
  }
  createReadStream(target).pipe(res)
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`)
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url)
    } else {
      await serveStatic(req, res, url)
    }
  } catch (error) {
    const status =
      error instanceof HttpError
        ? error.status
        : Number.isInteger(error?.status) && error.status >= 400 && error.status <= 599
          ? error.status
          : 500
    if (!res.headersSent) {
      if (req.url?.startsWith('/api/')) sendJson(res, status, { error: error.message || '服务器内部错误' })
      else sendText(res, status, error.message || '服务器内部错误')
    } else {
      res.end()
    }
    if (status >= 500 && error?.name !== 'CoachError') console.error(error)
  }
})

let shuttingDown = false
async function shutdown() {
  if (shuttingDown) return
  shuttingDown = true
  server.close()
  await withPreviewLock(() => stopPreviewLocked())
  process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

server.once('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`端口 ${port} 已被占用，请换一个端口：npm run workbench -- --port ${port + 1}`)
  } else {
    console.error(error)
  }
  process.exit(1)
})

server.listen(port, host, () => {
  console.log(`Workbook 本地工作台已启动：http://${host === '127.0.0.1' ? '127.0.0.1' : host}:${port}/`)
  console.log('原有练习方式不变，仍然可以使用 npm run ex -- <线> <slug> 单独运行。')
})
