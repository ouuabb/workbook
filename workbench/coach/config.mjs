import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { CoachError } from './errors.mjs'

const text = (value) => (typeof value === 'string' ? value.trim() : '')
const trimSlash = (value) => value.replace(/\/+$/, '')

export function dataDir(env = process.env) {
  const custom = text(env.WORKBENCH_DATA_DIR)
  return custom ? path.resolve(custom) : path.join(os.homedir(), '.workbook-workbench')
}

export function configPath(env = process.env) {
  const custom = text(env.WORKBENCH_CONFIG)
  return custom ? path.resolve(custom) : path.join(dataDir(env), 'config.json')
}

function dshZxSettingsPath(env = process.env) {
  const home = text(env.DSH_HOME) || path.join(os.homedir(), '.dsh')
  return path.join(home, 'zx-notes', 'settings.json')
}

async function readJsonFile(file, { strict = false } = {}) {
  let raw
  try {
    raw = await fs.readFile(file, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return null
    if (strict) throw new CoachError(500, `读取讲解配置失败：${file}（${error.message}）`)
    return null
  }
  try {
    const value = JSON.parse(raw)
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch (error) {
    if (strict) throw new CoachError(500, `讲解配置不是合法 JSON：${file}`)
    return null
  }
}

export async function loadCoachConfig(env = process.env) {
  const file = (await readJsonFile(configPath(env), { strict: true })) || {}
  const dsh = (await readJsonFile(dshZxSettingsPath(env))) || {}
  const fileModel = file.model && typeof file.model === 'object' ? file.model : {}
  const fileZx = file.zx && typeof file.zx === 'object' ? file.zx : {}
  const headers =
    fileModel.headers && typeof fileModel.headers === 'object' && !Array.isArray(fileModel.headers)
      ? Object.fromEntries(
          Object.entries(fileModel.headers).filter(
            ([name, value]) => typeof name === 'string' && typeof value === 'string',
          ),
        )
      : {}

  const model = {
    baseUrl: trimSlash(
      text(env.WORKBENCH_LLM_BASE_URL) ||
        text(fileModel.baseUrl) ||
        text(file.modelBaseUrl) ||
        'https://api.deepseek.com',
    ),
    apiKey:
      text(env.WORKBENCH_LLM_API_KEY) ||
      text(env.DEEPSEEK_API_KEY) ||
      text(fileModel.apiKey) ||
      text(file.modelApiKey),
    model:
      text(env.WORKBENCH_LLM_MODEL) ||
      text(fileModel.model) ||
      text(file.modelName) ||
      'deepseek-chat',
    headers,
  }
  const zx = {
    baseUrl: trimSlash(
      text(env.WORKBENCH_ZX_BASE_URL) ||
        text(fileZx.baseUrl) ||
        text(file.zxBaseUrl) ||
        text(dsh.baseUrl),
    ),
    apiKey:
      text(env.WORKBENCH_ZX_API_KEY) ||
      text(fileZx.apiKey) ||
      text(file.zxApiKey) ||
      text(dsh.apiKey),
  }
  return {
    model,
    zx,
    configPath: configPath(env),
    dataDir: dataDir(env),
  }
}

export function coachStatus(config) {
  const missing = []
  if (!config.model.baseUrl) missing.push('model.baseUrl')
  if (!config.model.apiKey) missing.push('model.apiKey')
  if (!config.zx.baseUrl) missing.push('zx.baseUrl')
  if (!config.zx.apiKey) missing.push('zx.apiKey')
  return {
    ready: missing.length === 0,
    missing,
    configPath: config.configPath,
    dataDir: config.dataDir,
    model: {
      baseUrl: config.model.baseUrl,
      model: config.model.model,
      hasKey: config.model.apiKey !== '',
    },
    zx: {
      baseUrl: config.zx.baseUrl,
      hasKey: config.zx.apiKey !== '',
    },
  }
}
