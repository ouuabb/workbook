import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import { loadCoachConfig, coachStatus } from '../coach/config.mjs'

async function withTempDir(run) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'workbench-config-'))
  try {
    await run(dir)
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
}

test('讲解只读取工作台自己的配置与环境变量，不读取 DSH 设置', async () => {
  await withTempDir(async (dir) => {
    const configFile = path.join(dir, 'config.json')
    const dshHome = path.join(dir, 'dsh-home')
    await fs.mkdir(path.join(dshHome, 'zx-notes'), { recursive: true })
    await fs.writeFile(
      path.join(dshHome, 'zx-notes', 'settings.json'),
      JSON.stringify({ baseUrl: 'https://zx.dsh.example', apiKey: 'zxk_dsh' }),
    )
    await fs.writeFile(
      configFile,
      JSON.stringify({
        model: {
          baseUrl: 'https://model.example',
          apiKey: 'sk-test',
          model: 'test-model',
        },
      }),
    )

    const config = await loadCoachConfig({
      WORKBENCH_CONFIG: configFile,
      WORKBENCH_DATA_DIR: dir,
      DSH_HOME: dshHome,
    })

    assert.equal(config.model.apiKey, 'sk-test')
    assert.equal(config.model.maxTokens, 8192)
    assert.equal(config.model.contextWindow, 64000)
    assert.equal(config.model.groundingCheck, true)
    assert.equal(config.zx.baseUrl, '')
    assert.equal(config.zx.apiKey, '')
    const status = coachStatus(config)
    assert.equal(status.ready, false)
    assert.deepEqual(status.missing, ['zx.baseUrl', 'zx.apiKey'])
  })
})

test('zx 配置直接来自工作台配置或环境变量', async () => {
  await withTempDir(async (dir) => {
    const configFile = path.join(dir, 'config.json')
    await fs.writeFile(
      configFile,
      JSON.stringify({
        model: {
          baseUrl: 'https://model.example/v1',
          apiKey: 'sk-test',
          model: 'test-model',
          maxTokens: 4096,
          contextWindow: 64000,
          groundingCheck: false,
          retry: { maxRetries: 2, initialDelayMs: 100, jitterRatio: 0 },
        },
        zx: { baseUrl: 'https://zx.example/', apiKey: 'zxk-file' },
      }),
    )

    const fromFile = await loadCoachConfig({
      WORKBENCH_CONFIG: configFile,
      WORKBENCH_DATA_DIR: dir,
    })
    assert.equal(fromFile.zx.baseUrl, 'https://zx.example')
    assert.equal(fromFile.zx.apiKey, 'zxk-file')
    assert.equal(fromFile.model.maxTokens, 4096)
    assert.equal(fromFile.model.contextWindow, 64000)
    assert.equal(fromFile.model.groundingCheck, false)
    assert.deepEqual(fromFile.model.retry, { maxRetries: 2, initialDelayMs: 100, jitterRatio: 0 })
    assert.equal(coachStatus(fromFile).ready, true)

    const fromEnv = await loadCoachConfig({
      WORKBENCH_CONFIG: configFile,
      WORKBENCH_DATA_DIR: dir,
      WORKBENCH_ZX_BASE_URL: 'https://env-zx.example/',
      WORKBENCH_ZX_API_KEY: 'zxk-env',
    })
    assert.equal(fromEnv.zx.baseUrl, 'https://env-zx.example')
    assert.equal(fromEnv.zx.apiKey, 'zxk-env')
  })
})
