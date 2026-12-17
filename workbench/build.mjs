import { fileURLToPath } from 'node:url'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

const workbenchDir = path.dirname(fileURLToPath(import.meta.url))
const tempRoot = path.join(workbenchDir, 'node_modules', '.cache', 'workbench-tmp')
mkdirSync(tempRoot, { recursive: true })

// 有些 Windows 环境的系统临时目录权限不稳定；构建期间改用工作台自己的缓存目录。
const previousTemp = { TMP: process.env.TMP, TEMP: process.env.TEMP, TMPDIR: process.env.TMPDIR }
process.env.TMP = tempRoot
process.env.TEMP = tempRoot
process.env.TMPDIR = tempRoot

let build
try {
  ;({ build } = await import('vite'))
} catch {
  console.error('找不到工作台依赖。请先在仓库根目录执行：npm install --prefix workbench')
  process.exit(1)
}

try {
  await build({
    root: workbenchDir,
    configFile: path.join(workbenchDir, 'vite.config.mjs'),
    logLevel: 'warn',
  })
} finally {
  for (const key of ['TMP', 'TEMP', 'TMPDIR']) {
    if (previousTemp[key] === undefined) delete process.env[key]
    else process.env[key] = previousTemp[key]
  }
}

console.log('工作台界面已构建。')
