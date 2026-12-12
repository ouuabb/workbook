<script setup>
/**
 * SettingsDataView.vue —— 数据设置（导入 / 导出 / 重置）
 *
 * 1. 本文件教什么
 *    把多个 store 的快照拼成一个 JSON 文件导出；导入时先校验再分别调用各 store 的 hydrate()；
 *    重置只删除本应用的 localStorage key，然后整页重载，让所有 store 从种子数据重新开始。
 * 2. 这些 API 的最小用法
 *    JSON.stringify(snapshot, null, 2) / JSON.parse(text)
 *    URL.createObjectURL(new Blob([text], { type: 'application/json' }))
 *    appKeys().forEach(removeKey)
 * 3. 本文件在数据流里起什么作用
 *    导出是「读 store 当前值」，导入是「写 store」，两条路都经过各 store 自己的 hydrate()，
 *    所以非法字段会被就地兜底，而不是把坏数据直接塞进响应式系统。
 * 4. 常见错误
 *    - 导入时不校验 JSON，坏文件直接让整页崩溃。
 *    - 重置时用 localStorage.clear()，把别的应用（甚至别的项目）的数据也清掉。
 * 5. 相关文件
 *    ../utils/storage.js（appKeys/storageUsage/buildExportFile）、四个 store 的 hydrate()
 * 6. 阅读顺序
 *    先看 exportAll()，再看 importFile() 的校验顺序，最后看 resetAll()。
 */

//
// 【十一、界面复盘】
// 1. 顶部：存储用量。
// 2. 导出区：按钮 + 说明。
// 3. 导入区：文件选择 + 结果。
// 4. 重置区：危险按钮 + 两步确认。
// 5. 每块都有简短后果说明。
//
// 【十二、练习】
// 1. 还原最近一次导入。
// 2. 显示数据版本号。


//
// 【八、备份与恢复的组合】
// 1. 导出用于迁移与备份。
// 2. 导入用于恢复，导入会覆盖当前数据。
// 3. 重置用于回到种子状态。
// 4. 三种操作都应在页面顶部说明后果。
// 5. 危险操作放在页面下方，避免误触。
//
// 【九、导出前的提醒】
// 1. 提醒用户文件可能含敏感信息。
// 2. 提醒导入会覆盖现有数据。
// 3. 大文件不做压缩，保持可读。
// 4. 文件名带日期，便于区分。
//
// 【十、练习】
// 1. 导入前自动备份当前数据。
// 2. 导出只选集合。
// 3. 显示导入预览。

// ────────────────────────────────────────────────────────────
// 延伸阅读：导出文件的格式与导入的校验顺序
// ────────────────────────────────────────────────────────────
//
// 【一、导出文件长什么样】
// 1. 顶层字段：app、version、exportedAt、data。
// 2. data 下按 store 分四个键：collections/environments/history/settings。
// 3. collections 是集合数组，每个集合含 requests。
// 4. environments 含 list 与 activeId。
// 5. history 是记录数组，settings 是偏好对象。
// 6. 为什么带上时间戳？方便判断备份的新旧。
//
// 【二、导入的校验顺序】
// 1. 读文件文本，JSON.parse 失败直接提示。
// 2. 检查 app 字段，不匹配拒绝导入。
// 3. 检查 data 是否存在。
// 4. 逐 store 调用 hydrate，缺失的键用默认值兜底。
// 5. 最后重算存储占用并刷新页面状态。
// 6. 为什么逐 store 而不是整块替换？
//    每个 store 自己知道合法形状，校验逻辑内聚。
//
// 【三、hydrate 的职责】
// 1. 把外部数据变成合法内部状态。
// 2. 字段缺失时补默认值。
// 3. 类型不对时丢弃或回退。
// 4. 不抛异常，坏数据最多导致空列表。
// 5. 返回 void，调用方只需关心副作用。
//
// 【四、存储配额】
// 1. localStorage 通常上限 5MB。
// 2. 超限时写入抛异常。
// 3. 历史记录是最容易膨胀的数据。
// 4. 用 historyLimit 控制条数是第一道防线。
// 5. 存储用量展示让用户有感知。
//
// 【五、重置的语义】
// 1. 重置 = 清空 localStorage 中的四个键。
// 2. 内存中的 store 也要同步清空，不能只删存储。
// 3. 刷新后重新落种子数据。
// 4. 两步确认防止误触。
// 5. 重置不影响剪贴板、下载文件等外部状态。
//
// 【六、安全与隐私】
// 1. 导出文件可能含令牌，分享前检查。
// 2. 历史 URL 的查询参数可能含敏感值。
// 3. 不要把生产数据导入演示环境。
// 4. 浏览器存储不加密。
//
// 【七、练习】
// 1. 给导出文件加校验和。
// 2. 支持只导出集合、不含历史。
// 3. 导入前显示差异预览。
//
// ────────────────────────────────────────────────────────────

// ────────────────────────────────────────────────────────────
// 本文件精读：设置 - 数据管理
// 导出、导入、重置：把整个应用的持久化数据当做一个整体来管理
// ────────────────────────────────────────────────────────────
//
// 【一、职责】
// 1. 导出：把四个 store 的快照打包成一个 JSON 文件。
// 2. 导入：读 JSON 文件，校验后回填四个 store。
// 3. 重置：清空所有数据，恢复种子。
//
// 【二、为什么快照要带版本】
// - buildExportFile 会写入 app 名、schema 版本、导出时间。
// - 导入时先看 app 字段，避免把别的项目的 JSON 灌进来。
// - 版本号留给未来做迁移：旧版本文件按旧规则解析。
//
// 【三、状态】
// - fileInput：隐藏的 file input 的模板引用。
//   为什么用 ref 调 click()？原生 input 样式难看，
//   隐藏后用按钮触发，交互更可控。
// - pendingReset：重置的两步确认。
// - usage：storageUsage() 的结果，展示占用多少字节。
// - lastImport：最近一次导入的结果文案（成功/失败原因）。
// - usageText：usage 的人类可读格式（KB/MB）。
//
// 【四、函数】
// - collectSnapshots()：按固定键名收集四个 store 的数据。
//   顺序固定，导出文件可读、可 diff。
// - exportAll()：collectSnapshots → buildExportFile →
//   Blob + a[download] 触发下载 → removeChild 清理。
//   为什么不走后端？纯前端项目，本地数据本地导出。
// - pickFile()：fileInput.value?.click()。
// - importFile(event)：读取文件 → JSON.parse（try/catch）→
//   校验 app 字段 → 逐 store 回填 → 记录 lastImport。
//   为什么用 file.text() 而不是 FileReader？
//   现代浏览器的 File 已实现 text()，少一层事件回调。
// - resetAll()：两步确认 → 四个 store 各自 reset/hydrate →
//   清 localStorage → 重新计算 usage。
//
// 【五、模板】
// 1. 导出卡：按钮 + 说明（包含哪些数据）。
// 2. 导入卡：隐藏 input + 按钮 + 最近一次结果。
// 3. 重置卡：危险色 + 两步确认文案。
// 4. 存储用量条：展示当前 localStorage 占用。
//
// 【六、样式】
// - 三张卡片纵向排列，每张卡一行标题 + 一行说明 + 按钮。
// - 重置按钮用 danger 变体，视觉上区分不可逆操作。
//
// 【七、反例】
// 反例一：导入后不校验 app 字段
//   问题：导入别的项目 JSON，页面数据形状不匹配。
// 反例二：JSON.parse 不 try/catch
//   问题：用户选了非 JSON 文件，控制台报错且无提示。
// 反例三：导出时直接序列化 store 的响应式对象
//   问题：可能带上内部字段；先取快照更干净。
// 反例四：重置只清 store 不写 localStorage
//   问题：刷新后旧数据又回来了。
// 反例五：重置一点就执行
//   问题：不可逆操作必须二次确认。
//
// 【八、练习】
// 1. 导出文件名带上日期。
// 2. 导入前展示文件内容摘要（集合数/请求数）。
// 3. 给导入加「合并」和「覆盖」两种模式。
// 4. 把存储用量做成进度条（localStorage 通常 5MB 上限）。
//
// ────────────────────────────────────────────────────────────

import { computed, ref } from 'vue'
import AppButton from '@/components/AppButton.vue'
import AppPanel from '@/components/AppPanel.vue'
import { useToast } from '@/composables/useToast'
import { useCollectionsStore } from '@/stores/collections'
import { useEnvironmentsStore } from '@/stores/environments'
import { useHistoryStore } from '@/stores/history'
import { useSettingsStore } from '@/stores/settings'
import { formatBytes } from '@/utils/format'
import { appKeys, buildExportFile, removeKey, storageUsage } from '@/utils/storage'

const collections = useCollectionsStore()
const environments = useEnvironmentsStore()
const history = useHistoryStore()
const settings = useSettingsStore()
const { push } = useToast()

const fileInput = ref(null)
const pendingReset = ref(false)
const usage = ref(storageUsage())
const lastImport = ref('')

const usageText = computed(() => {
  const { bytes, keys } = usage.value
  return `${keys.length} 个键 · 约 ${formatBytes(bytes)}`
})

function collectSnapshots() {
  return {
    collections: { collections: collections.collections },
    environments: { list: environments.list, activeId: environments.activeId },
    history: { entries: history.entries },
    settings: {
      theme: settings.theme,
      density: settings.density,
      timeoutMs: settings.timeoutMs,
      historyLimit: settings.historyLimit,
    },
  }
}

function exportAll() {
  const text = buildExportFile(collectSnapshots())
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `vue3-api-console-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  // 用完必须释放，否则 blob 会一直占内存直到页面关闭。
  URL.revokeObjectURL(url)
  push('已导出 JSON 快照', 'ok')
}

function pickFile() {
  fileInput.value?.click()
}

async function importFile(event) {
  const file = event.target.files?.[0]
  if (!file) return

  let payload
  try {
    payload = JSON.parse(await file.text())
  } catch {
    push('文件不是合法 JSON', 'error')
    event.target.value = ''
    return
  }

  const data = payload && typeof payload === 'object' && payload.data ? payload.data : payload
  if (!data || typeof data !== 'object') {
    push('文件结构不认识：缺少 data 字段', 'error')
    event.target.value = ''
    return
  }

  let applied = 0
  if (Array.isArray(data.collections?.collections)) {
    collections.hydrate(data.collections)
    applied += 1
  }
  if (Array.isArray(data.environments?.list)) {
    environments.hydrate(data.environments)
    applied += 1
  }
  if (Array.isArray(data.history?.entries)) {
    history.hydrate(data.history)
    applied += 1
  }
  if (data.settings && typeof data.settings === 'object') {
    settings.hydrate(data.settings)
    applied += 1
  }

  event.target.value = ''
  usage.value = storageUsage()
  if (applied === 0) {
    push('文件里没有可导入的数据块', 'warn')
    return
  }
  lastImport.value = `${file.name} · ${applied} 个数据块 · ${new Date().toLocaleTimeString()}`
  push(`已导入 ${applied} 个数据块`, 'ok')
}

function resetAll() {
  if (!pendingReset.value) {
    pendingReset.value = true
    return
  }
  for (const key of appKeys()) removeKey(key)
  pendingReset.value = false
  // 所有 store 都已经从内存里的旧值出发了，最稳妥的做法是整页重载，让种子数据重新走一遍启动流程。
  window.location.reload()
}
</script>

<template>
  <div class="settings-data">
    <AppPanel title="导出" subtitle="把集合、环境、历史与设置打包成一个 JSON 文件">
      <p class="desc">
        导出的文件带 <code>app</code>、<code>version</code>、<code>exportedAt</code> 三个元字段，
        导入时可以据此判断来源与版本。
      </p>
      <AppButton variant="primary" @click="exportAll">下载 JSON 快照</AppButton>
    </AppPanel>

    <AppPanel title="导入" subtitle="导入会覆盖当前同名的数据块">
      <p class="desc">只识别带 <code>data.collections</code> / <code>data.environments</code> / <code>data.history</code> / <code>data.settings</code> 的结构，坏数据会被各 store 的 hydrate 兜底。</p>
      <input ref="fileInput" class="hidden-input" type="file" accept="application/json,.json" @change="importFile" />
      <AppButton @click="pickFile">选择 JSON 文件</AppButton>
      <p v-if="lastImport" class="desc desc--muted">最近一次导入：{{ lastImport }}</p>
    </AppPanel>

    <AppPanel title="本地存储" subtitle="本应用只写 vue3-console: 前缀的键">
      <!-- TODO [阶段 10 · 设置与数据] @todo VUE3-10.1.1
           目标：用双大括号把「本地存储占用」的表达式结果输出到页面上
           输入：组件里的字符串表达式 usageText（形如「3 个键 · 约 1.2 KB」）
           输出：页面显示「已占用：3 个键 · 约 1.2 KB」这样的纯文本
           验收：打开设置 → 数据页，本地存储面板显示用量文本；把 usageText 改成含 <b> 的字符串，页面只显示尖括号原文、不渲染成粗体
           提示：{{ }} 只输出文本、不解析 HTML；这里不要用 v-html -->
      <p class="desc">已占用：（练习 10.1.1：这里应插值显示 usageText）</p>
      <ul class="keys">
        <li v-for="key in usage.keys" :key="key" class="keys__item">{{ key }}</li>
        <li v-if="!usage.keys.length" class="keys__item keys__item--empty">还没有写入任何键</li>
      </ul>
    </AppPanel>

    <AppPanel title="重置" tone="danger" subtitle="删除本应用的全部本地数据并重新加载">
      <p class="desc">只会删除 <code>vue3-console:</code> 开头的键，不会碰同一域名下的其它数据。</p>
      <div class="actions">
        <AppButton v-if="!pendingReset" variant="danger" @click="resetAll">重置全部数据</AppButton>
        <template v-else>
          <AppButton variant="danger" @click="resetAll">确认重置</AppButton>
          <AppButton variant="quiet" @click="pendingReset = false">取消</AppButton>
        </template>
      </div>
    </AppPanel>
  </div>
</template>

<style scoped>
.settings-data {
  display: grid;
  gap: 16px;
}

.desc {
  margin: 0 0 12px;
  font-size: 13px;
  color: var(--muted);
  line-height: 1.7;
}

.desc--muted {
  margin: 10px 0 0;
  font-size: 12px;
}

.desc code {
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--surface-2);
}

.hidden-input {
  display: none;
}

.keys {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 6px;
}

.keys__item {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--muted);
  padding: 6px 10px;
  border-radius: 6px;
  background: var(--surface-2);
}

.keys__item--empty {
  font-family: var(--sans);
}

.actions {
  display: flex;
  gap: 8px;
}
</style>
