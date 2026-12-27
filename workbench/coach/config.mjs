import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { CoachError } from './errors.mjs'

const text = (value) => (typeof value === 'string' ? value.trim() : '')
const trimSlash = (value) => value.replace(/\/+$/, '')
const positiveNumber = (value) => {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? number : undefined
}

export function dataDir(env = process.env) {
  const custom = text(env.WORKBENCH_DATA_DIR)
  return custom ? path.resolve(custom) : path.join(os.homedir(), '.workbook-workbench')
}

export function configPath(env = process.env) {
  const custom = text(env.WORKBENCH_CONFIG)
  return custom ? path.resolve(custom) : path.join(dataDir(env), 'config.json')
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
  const retryInput =
    fileModel.retry && typeof fileModel.retry === 'object' && !Array.isArray(fileModel.retry)
      ? fileModel.retry
      : {}
  const retry = {}
  if (Number.isSafeInteger(retryInput.maxRetries) && retryInput.maxRetries >= 0) {
    retry.maxRetries = retryInput.maxRetries
  }
  for (const key of ['initialDelayMs', 'maxDelayMs', 'jitterRatio']) {
    if (typeof retryInput[key] === 'number' && Number.isFinite(retryInput[key])) {
      retry[key] = retryInput[key]
    }
  }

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
    maxTokens:
      positiveNumber(env.WORKBENCH_LLM_MAX_TOKENS) ??
      positiveNumber(fileModel.maxTokens) ??
      8192,
    contextWindow:
      positiveNumber(env.WORKBENCH_LLM_CONTEXT_WINDOW) ??
      positiveNumber(fileModel.contextWindow) ??
      64000,
    groundingCheck: fileModel.groundingCheck !== false,
    retry,
  }
  const zx = {
    baseUrl: trimSlash(
      text(env.WORKBENCH_ZX_BASE_URL) ||
        text(fileZx.baseUrl) ||
        text(file.zxBaseUrl),
    ),
    apiKey:
      text(env.WORKBENCH_ZX_API_KEY) ||
      text(fileZx.apiKey) ||
      text(file.zxApiKey),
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
