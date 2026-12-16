#!/usr/bin/env node
import { mkdir, readFile, readdir, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import AdmZip from 'adm-zip'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const siteRoot = path.join(repoRoot, 'site')
const downloadsRoot = path.join(siteRoot, 'downloads')
const acceptanceRoot = path.join(repoRoot, 'acceptance')
const manifest = JSON.parse(await readFile(path.join(repoRoot, 'manifest', 'exercises.json'), 'utf8'))

const trackTitles = {
  'vue3-core': 'Vue 3 核心',
  'vue-router4': 'Vue Router 4',
  pinia: 'Pinia',
  'vue2-core': 'Vue 2 核心',
  'vue-router3': 'Vue Router 3',
  vuex: 'Vuex',
}
const excludedNames = new Set(['node_modules', 'dist', '.vite', '.DS_Store'])
const toolFiles = ['run-exercise.mjs', 'verify-exercises.mjs', 'build-index.mjs']

function escapeCell(value) {
  return String(value).replaceAll('|', '\\|')
}

async function addDirectory(zip, sourceDir, zipBase) {
  const entries = await readdir(sourceDir, { withFileTypes: true })
  for (const entry of entries) {
    if (excludedNames.has(entry.name)) continue
    const source = path.join(sourceDir, entry.name)
    const destination = `${zipBase}/${entry.name}`
    if (entry.isDirectory()) {
      await addDirectory(zip, source, destination)
    } else if (entry.isFile()) {
      zip.addFile(destination, await readFile(source))
    }
  }
}

function renderIndex(track, entries) {
  const cardBaseUrl = manifest.cardBaseUrl.replace(/\/$/, '')
  const lines = [
    '# 单点练习索引',
    '',
    '> 自动生成，不要手改；运行 `npm run index` 重新生成。',
    '',
    `当前共 ${entries.length} 个 active 练习。`,
    '',
    `## ${track}`,
    '',
    '| 序号 | 知识卡 | 阶段 | 练习 |',
    '| --- | --- | --- | --- |',
  ]
  for (const entry of entries) {
    const cardUrl = `${cardBaseUrl}/${entry.cardRid}`
    const exercisePath = `tracks/${entry.track}/stages/${entry.stage}/${entry.slug}/README.md`
    lines.push(
      `| ${entry.order} | [${escapeCell(`${entry.cardNumber} ${entry.cardTitle}`)}](${cardUrl}) | ${escapeCell(entry.stage)} | [${escapeCell(entry.slug)}](${exercisePath}) |`,
    )
  }
  return `${lines.join('\n')}\n`
}

function renderReadme(track, title, entries) {
  const first = entries[0]
  return [
    `# ${title} · 单点练习`,
    '',
    `本压缩包只包含 \`${track}\` 这一条线的 ${entries.length} 个单点练习。解压后进入 \`${track}/\` 目录再运行：`,
    '',
    '```bash',
    `npm install --prefix tracks/${track}`,
    `npm run ex -- ${track} ${first.slug}`,
    '```',
    '',
    '浏览器打开命令输出的地址（默认 `http://localhost:5173`）。',
    '',
    `- 全部练习：\`INDEX.md\``,
    `- 换一个练习：\`npm run ex -- ${track} <slug>\``,
    `- 重新生成本线索引：\`npm run index\``,
    `- 本地校验：\`npm run verify\``,
    '',
    '每个练习目录的 `README.md` 里有一个对应知识卡的链接。',
    '',
    '验收单在 `acceptance/<track>/<slug>.md`，本压缩包已包含全部 active 练习的验收单；`acceptance/README.md` 说明格式。',
    '',
  ].join('\n')
}

await mkdir(downloadsRoot, { recursive: true })
await rm(downloadsRoot, { recursive: true, force: true })
await mkdir(downloadsRoot, { recursive: true })

for (const track of Object.keys(trackTitles)) {
  const title = trackTitles[track]
  const allEntries = manifest.exercises.filter((entry) => entry.track === track)
  const activeEntries = allEntries
    .filter((entry) => entry.status === 'active')
    .sort((left, right) => Number(left.order) - Number(right.order))
  if (activeEntries.length === 0) continue

  const zip = new AdmZip()
  const prefix = track
  const packageJson = {
    name: `workbook-${track}`,
    version: '0.1.0',
    private: true,
    description: `${title} 单点练习包`,
    scripts: {
      ex: 'node tools/run-exercise.mjs',
      verify: 'node tools/verify-exercises.mjs',
      index: 'node tools/build-index.mjs',
    },
  }

  zip.addFile(`${prefix}/README.md`, Buffer.from(renderReadme(track, title, activeEntries)))
  zip.addFile(`${prefix}/INDEX.md`, Buffer.from(renderIndex(track, activeEntries)))
  zip.addFile(`${prefix}/package.json`, Buffer.from(`${JSON.stringify(packageJson, null, 2)}\n`))
  zip.addFile(`${prefix}/.gitignore`, Buffer.from('node_modules/\ndist/\n.vite/\n*.log\n.DS_Store\n'))
  zip.addFile(`${prefix}/manifest/exercises.json`, Buffer.from(`${JSON.stringify({ ...manifest, exercises: allEntries }, null, 2)}\n`))
  for (const tool of toolFiles) {
    zip.addFile(`${prefix}/tools/${tool}`, await readFile(path.join(repoRoot, 'tools', tool)))
  }
  for (const rel of ['README.md', '_template.md']) {
    zip.addFile(`${prefix}/acceptance/${rel}`, await readFile(path.join(acceptanceRoot, rel)))
  }
  for (const entry of activeEntries) {
    const source = path.join(acceptanceRoot, track, `${entry.slug}.md`)
    zip.addFile(`${prefix}/acceptance/${track}/${entry.slug}.md`, await readFile(source))
  }
  await addDirectory(zip, path.join(repoRoot, 'tracks', track), `${prefix}/tracks/${track}`)

  zip.writeZip(path.join(downloadsRoot, `${track}.zip`))
  console.log(`已生成 ${track}.zip（${activeEntries.length} 个 active 练习）`)
}
