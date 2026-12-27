import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import { getState, updateState } from '../coach/state.mjs'

test('进度状态写入本机文件并校验输入', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'workbook-state-'))
  const previous = process.env.WORKBENCH_DATA_DIR
  process.env.WORKBENCH_DATA_DIR = dir
  try {
    const saved = await updateState({
      progress: { 'vue3-core/setup-function': 'doing' },
      flows: { 'vue3-core/setup-function': { step: 'code' } },
    })
    assert.equal(saved.progress['vue3-core/setup-function'], 'doing')
    assert.deepEqual(saved.flows['vue3-core/setup-function'], { step: 'code' })

    const loaded = await getState()
    assert.deepEqual(loaded, saved)

    await updateState({ progress: { 'vue3-core/setup-function': 'done' } })
    const merged = await getState()
    assert.equal(merged.progress['vue3-core/setup-function'], 'done')
    assert.deepEqual(merged.flows['vue3-core/setup-function'], { step: 'code' })

    await assert.rejects(
      () => updateState({ progress: { 'bad key': 'doing' } }),
      /进度键不合法/,
    )
    await assert.rejects(
      () => updateState({ progress: { 'vue3-core/setup-function': 'nope' } }),
      /进度值不合法/,
    )
    await assert.rejects(
      () => updateState({ flows: { 'vue3-core/setup-function': { step: 'nope' } } }),
      /步骤不合法/,
    )
  } finally {
    if (previous === undefined) delete process.env.WORKBENCH_DATA_DIR
    else process.env.WORKBENCH_DATA_DIR = previous
    await fs.rm(dir, { recursive: true, force: true })
  }
})
