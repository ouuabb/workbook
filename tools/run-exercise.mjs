#!/usr/bin/env node
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)

function usage() {
  console.log('用法：npm run ex -- <线> <练习 slug> [--port 5174] [--host 127.0.0.1]')
}

if (args.includes('--help') || args.includes('-h')) {
  usage()
  process.exit(0)
}

let track = ''
let slug = ''
let port = '5173'
let host = '127.0.0.1'

for (let index = 0; index < args.length; index += 1) {
  const arg = args[index]
  if (arg === '--port' || arg === '--host') {
    const value = args[index + 1]
    if (!value) {
      console.error(`参数 ${arg} 缺少值`)
      process.exit(1)
    }
    if (arg === '--port') port = value
    else host = value
    index += 1
    continue
  }
  if (arg.startsWith('--port=')) {
    port = arg.slice('--port='.length)
    continue
  }
  if (arg.startsWith('--host=')) {
    host = arg.slice('--host='.length)
    continue
  }
  if (arg.startsWith('-')) {
    console.error(`未知参数：${arg}`)
    usage()
    process.exit(1)
  }
  if (!track) track = arg
  else if (!slug) slug = arg
  else {
    console.error(`多余的参数：${arg}`)
    usage()
    process.exit(1)
  }
}

if (!Number.isInteger(Number(port)) || Number(port) < 1 || Number(port) > 65535) {
  console.error(`端口不合法：${port}`)
  process.exit(1)
}

if (!track || !slug) {
  usage()
  process.exit(1)
}

let manifest
try {
  manifest = JSON.parse(await readFile(path.join(repoRoot, 'manifest', 'exercises.json'), 'utf8'))
} catch (error) {
  console.error(`读取 manifest/exercises.json 失败：${error.message}`)
  process.exit(1)
}

const entry = manifest.exercises.find(
  (item) => item.track === track && item.slug === slug && item.status === 'active',
)

if (!entry) {
  const candidates = manifest.exercises
    .filter((item) => item.track === track && item.status === 'active')
    .map((item) => item.slug)
  console.error(`找不到活动练习：${track} / ${slug}`)
  if (candidates.length > 0) console.error(`这条线可用的练习：${candidates.join('、')}`)
  process.exit(1)
}

const trackDir = path.join(repoRoot, 'tracks', track)
const exerciseDir = path.join(trackDir, 'stages', entry.stage, entry.dir || entry.slug)
const viteBin = path.join(trackDir, 'node_modules', 'vite', 'bin', 'vite.js')
const configFile = path.join(trackDir, 'vite.config.mjs')

if (!existsSync(exerciseDir)) {
  console.error(`练习目录不存在：${exerciseDir}`)
  process.exit(1)
}

if (!existsSync(viteBin)) {
  console.error(`[${track}] 依赖尚未安装。请先执行：npm install --prefix tracks/${track}`)
  process.exit(1)
}

console.log(`[单点练习] ${entry.cardNumber} ${entry.cardTitle}`)
console.log(`[目录] ${path.relative(repoRoot, exerciseDir)}`)
console.log(`[地址] http://${host}:${port}/`)

const child = spawn(
  process.execPath,
  [viteBin, exerciseDir, '--config', configFile, '--host', host, '--port', port, '--strictPort'],
  { cwd: trackDir, stdio: 'inherit' },
)

child.on('error', (error) => {
  console.error(`启动练习失败：${error.message}`)
  process.exitCode = 1
})

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
    return
  }
  process.exitCode = code ?? 1
})
