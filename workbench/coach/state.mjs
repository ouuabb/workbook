import fs from 'node:fs/promises'
import path from 'node:path'
import { CoachError } from './errors.mjs'
import { dataDir } from './config.mjs'

export const PROGRESS_VALUES = ['todo', 'doing', 'done', 'review']
export const FLOW_STEPS = ['read', 'task', 'code', 'check', 'answer', 'accept']
export const FLOW_STEP_LABELS = {
  read: '读知识索引',
  task: '找任务',
  code: '改代码',
  check: '预览自检',
  answer: '答理解题',
  accept: '对验收单',
}
export const PROGRESS_LABELS = {
  todo: '未开始',
  doing: '在做',
  done: '已通过',
  review: '待复习',
}

const KEY_PATTERN = /^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/

export function statePath() {
  return path.join(dataDir(), 'state.json')
}

function sanitizeProgress(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new CoachError(400, 'progress 必须是对象')
  }
  const out = {}
  for (const [key, value] of Object.entries(input)) {
    if (!KEY_PATTERN.test(key)) throw new CoachError(400, `进度键不合法：${key}`)
    if (!PROGRESS_VALUES.includes(value)) throw new CoachError(400, `进度值不合法：${key}=${value}`)
    out[key] = value
  }
  return out
}

function sanitizeFlows(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new CoachError(400, 'flows 必须是对象')
  }
  const out = {}
  for (const [key, value] of Object.entries(input)) {
    if (!KEY_PATTERN.test(key)) throw new CoachError(400, `步骤键不合法：${key}`)
    const step = typeof value === 'string' ? value : value?.step
    if (!FLOW_STEPS.includes(step)) throw new CoachError(400, `步骤不合法：${key}=${step}`)
    out[key] = { step }
  }
  return out
}

async function readStateFile() {
  let raw
  try {
    raw = await fs.readFile(statePath(), 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return { progress: {}, flows: {} }
    throw new CoachError(500, `读取学习进度失败：${error.message}`)
  }
  let data
  try {
    data = JSON.parse(raw)
  } catch {
    throw new CoachError(500, `学习进度文件不是合法 JSON：${statePath()}`)
  }
  return {
    progress: sanitizeProgress(data?.progress || {}),
    flows: sanitizeFlows(data?.flows || {}),
  }
}

async function writeStateFile(state) {
  const file = statePath()
  await fs.mkdir(path.dirname(file), { recursive: true })
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
  await fs.writeFile(tmp, JSON.stringify(state, null, 2), 'utf8')
  await fs.rename(tmp, file)
}

let queue = Promise.resolve()

export function getState() {
  const task = () => readStateFile()
  const next = queue.then(task, task)
  queue = next.catch(() => undefined)
  return next
}

export function updateState(patch = {}) {
  const task = async () => {
    const current = await readStateFile()
    const next = {
      progress: patch.progress
        ? { ...current.progress, ...sanitizeProgress(patch.progress) }
        : current.progress,
      flows: patch.flows ? { ...current.flows, ...sanitizeFlows(patch.flows) } : current.flows,
    }
    await writeStateFile(next)
    return next
  }
  const next = queue.then(task, task)
  queue = next.catch(() => undefined)
  return next
}
