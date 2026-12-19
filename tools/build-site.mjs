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
  'vue3-nav': 'Vue 3 导航卡',
  'vue3-core': 'Vue 3 细节卡',
  'vue-router4': 'Vue Router 4',
  pinia: 'Pinia',
  'vue2-core': 'Vue 2 核心',
  'vue-router3': 'Vue Router 3',
  vuex: 'Vuex',
  javascript: 'JavaScript 核心',
}
const excludedNames = new Set(['node_modules', 'dist', '.vite', '.DS_Store'])
const toolFiles = ['run-exercise.mjs', 'verify-exercises.mjs', 'build-index.mjs']

function escapeCell(value) {
  return String(value).replaceAll('|', '\\|')
}

async function addDirectory(zip, sourceDir, zipBase, sourceRel, dirMap) {
  const entries = await readdir(sourceDir, { withFileTypes: true })
  for (const entry of entries) {
    if (excludedNames.has(entry.name)) continue
    const source = path.join(sourceDir, entry.name)
    const sourceRelChild = sourceRel ? `${sourceRel}/${entry.name}` : entry.name
    const destination = `${zipBase}/${dirMap.get(sourceRelChild) ?? entry.name}`
    if (entry.isDirectory()) {
      await addDirectory(zip, source, destination, sourceRelChild, dirMap)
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
    const exercisePath = `tracks/${entry.track}/stages/${entry.stage}/${entry.dir || entry.slug}/README.md`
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
    '## 练习步骤',
    '',
    '一次只做一道题，不要先通读所有知识卡。',
    '',
    '1. 首次使用先执行上面的安装命令，安装本线依赖；每条线只安装一次。',
    '2. 打开 `INDEX.md`，按序号从第 1 题开始；目录名前的两位序号与这里的序号一致。',
    '3. 打开这一题的 `知识索引.md` 看核心结论，再打开 `README.md`，点“对应线上知识卡”，重点看“最小示例”和“边界与常见错误”。',
    '4. 复制该 README 里的“运行”命令启动本题，打开终端输出的地址。每道题只有最后的练习名不同，不用自己拼命令。',
    '5. 打开本题 README 列出的 `TODO` 文件，只改题目要求的部分，不要改无关文件或增加依赖。',
    '6. 按 README 的“自检”验证页面行为，再用文字回答 `理解题.md` 里的理解题，最后对照 `acceptance/<track>/<slug>.md` 验收单，确认必过项、约束和理解题都能满足。',
    '7. 在终端按 `Ctrl+C` 停止当前练习，再开始下一题。',
    '',
    '每个练习目录的 `知识索引.md` 是本节要掌握的核心结论；先能复述结论，再动手做练习。`理解题.md` 是单独的理解题文件，可以直接在里面写回答。',
    '',
    '卡住时先重读知识卡的最小示例和常见错误，再请评审者按验收单检查；不要跳过验收直接往下做。',
    '',
    '## 其他命令',
    '',
    `- 全部练习：\`INDEX.md\``,
    `- 换一个练习：\`npm run ex -- ${track} <slug>\``,
    `- 重新生成本线索引：\`npm run index\``,
    `- 本地校验：\`npm run verify\``,
    '',    `- 全部练习：\`INDEX.md\``,
    `- 换一个练习：\`npm run ex -- ${track} <slug>\``,
    `- 重新生成本线索引：\`npm run index\``,
    `- 本地校验：\`npm run verify\``,
    '',
    '每个练习目录的 `README.md` 里有一个对应知识卡的链接，`理解题.md` 里是这道题的理解题。',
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

  // 压缩包内用两位序号前缀保证资源管理器按练习顺序排列；slug 与命令保持不变。
  const dirMap = new Map()
  const zipActiveEntries = activeEntries.map((entry) => {
    const dir = `${String(entry.order).padStart(2, '0')}-${entry.slug}`
    dirMap.set(`tracks/${entry.track}/stages/${entry.stage}/${entry.slug}`, dir)
    return { ...entry, dir }
  })
  const zipDirByKey = new Map(zipActiveEntries.map((entry) => [`${entry.track}/${entry.slug}`, entry.dir]))
  const zipAllEntries = allEntries.map((entry) => {
    const dir = zipDirByKey.get(`${entry.track}/${entry.slug}`)
    return dir ? { ...entry, dir } : entry
  })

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
  zip.addFile(`${prefix}/INDEX.md`, Buffer.from(renderIndex(track, zipActiveEntries)))
  zip.addFile(`${prefix}/package.json`, Buffer.from(`${JSON.stringify(packageJson, null, 2)}\n`))
  zip.addFile(`${prefix}/.gitignore`, Buffer.from('node_modules/\ndist/\n.vite/\n*.log\n.DS_Store\n'))
  zip.addFile(`${prefix}/manifest/exercises.json`, Buffer.from(`${JSON.stringify({ ...manifest, exercises: zipAllEntries }, null, 2)}\n`))
  for (const tool of toolFiles) {
    zip.addFile(`${prefix}/tools/${tool}`, await readFile(path.join(repoRoot, 'tools', tool)))
  }
  for (const rel of ['README.md', '_template.md']) {
    zip.addFile(`${prefix}/acceptance/${rel}`, await readFile(path.join(acceptanceRoot, rel)))
  }
  for (const entry of zipActiveEntries) {
    const source = path.join(acceptanceRoot, track, `${entry.slug}.md`)
    const acceptance = (await readFile(source, 'utf8')).replace(
      `- 练习：\`${entry.track}/stages/${entry.stage}/${entry.slug}\``,
      `- 练习：\`${entry.track}/stages/${entry.stage}/${entry.dir}\``,
    )
    zip.addFile(`${prefix}/acceptance/${track}/${entry.slug}.md`, Buffer.from(acceptance))
  }
  await addDirectory(zip, path.join(repoRoot, 'tracks', track), `${prefix}/tracks/${track}`, `tracks/${track}`, dirMap)

  zip.writeZip(path.join(downloadsRoot, `${track}.zip`))
  console.log(`已生成 ${track}.zip（${activeEntries.length} 个 active 练习）`)
}
