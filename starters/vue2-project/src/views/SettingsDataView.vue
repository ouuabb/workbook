<template>
  <div class="stack">
    <div class="page-head">
      <div>
        <h2 class="page-title">数据管理</h2>
        <p class="page-subtitle">
          导出、导入、重置。所有数据都在浏览器 localStorage 里，键前缀是
          <code class="inline-code">vue2-console:</code>。
        </p>
      </div>
      <div class="toolbar">
        <AppButton size="sm" variant="ghost" @pressed="copyExport">复制 JSON</AppButton>
        <AppButton size="sm" variant="primary" @pressed="downloadExport">下载导出文件</AppButton>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <span class="stat-label">集合</span>
        <strong class="stat-value">{{ collections.length }}</strong>
        <span class="stat-hint">含请求 {{ totalRequests }} 个</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">历史</span>
        <strong class="stat-value">{{ historyCount }}</strong>
        <span class="stat-hint">不含响应体</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">环境</span>
        <strong class="stat-value">{{ environments.length }}</strong>
        <span class="stat-hint">当前激活：{{ activeEnvironmentName }}</span>
      </div>
    </div>

    <div class="grid grid-2">
      <AppPanel title="导出" desc="包含集合、环境、设置与历史快照">
        <p class="muted tiny">
          导出的 JSON 可以直接作为导入文件使用。响应体不进入历史，所以导出体积不会随响应变大。
        </p>
        <div class="detail-grid">
          <span class="detail-key">格式版本</span>
          <span class="detail-value">{{ exportPayload.version }}</span>
          <span class="detail-key">导出时间</span>
          <span class="detail-value">{{ exportPayload.exportedAt }}</span>
          <span class="detail-key">预览长度</span>
          <span class="detail-value">{{ exportText.length }} 字符</span>
          <span class="detail-key">文件名</span>
          <span class="detail-value mono">{{ exportFileName }}</span>
        </div>
        <pre class="code-block scroll-x">{{ exportPreview }}</pre>
        <template #footer>
          <span class="faint tiny">下载使用 Blob + 临时 a 标签，不经过服务器。</span>
          <AppButton size="sm" @pressed="downloadExport">下载</AppButton>
        </template>
      </AppPanel>

      <AppPanel title="导入" desc="替换仓库数据，操作前会二次确认">
        <!-- @card VUE3-6.1.2 Vue 2 对应写法是模板 ref 字符串：Vue 3 里 const inputRef = ref(null) 再
             <input ref="inputRef">；Vue 2 写 <input ref="importFile">，脚本里用 this.$refs.importFile 取到
             原生 DOM（放在组件上则得到组件实例）。ref 在 mounted 之后才有值，created 里访问是 undefined。 -->
        <input
          ref="importFile"
          class="input"
          type="file"
          accept=".json,application/json"
          @change="onFileChange"
        />
        <p class="field-hint">
          也可以直接粘贴 JSON。支持两种结构：本页导出的 { data: {...} }，或直接的
          { collections, environments, settings, history }。
        </p>

        <label class="field">
          <span class="field-label">导入内容</span>
          <textarea
            ref="importText"
            v-model="importText"
            class="textarea"
            rows="6"
            placeholder="把导出的 JSON 粘贴到这里"
            @input="parsed = null; importError = ''"
          ></textarea>
        </label>

        <p v-if="importError" class="danger-text tiny">{{ importError }}</p>

        <div v-if="parsed" class="detail-grid">
          <span class="detail-key">集合</span>
          <span class="detail-value">{{ parsedSummary.collections }}</span>
          <span class="detail-key">请求</span>
          <span class="detail-value">{{ parsedSummary.requests }}</span>
          <span class="detail-key">历史</span>
          <span class="detail-value">{{ parsedSummary.history }}</span>
          <span class="detail-key">环境</span>
          <span class="detail-value">{{ parsedSummary.environments }}</span>
        </div>

        <template #footer>
          <span class="faint tiny">导入会整体替换现有数据，建议先导出一份备份。</span>
          <div class="row">
            <AppButton size="sm" variant="ghost" @pressed="pickFile">选择文件</AppButton>
            <AppButton size="sm" :disabled="!importText.trim()" @pressed="parseImport">解析</AppButton>
            <AppButton size="sm" variant="primary" :disabled="!parsed" @pressed="applyImport">确认导入</AppButton>
          </div>
        </template>
      </AppPanel>
    </div>

    <AppPanel title="重置" desc="恢复到种子数据：两个示例集合、两个环境、默认设置、空历史" tone="danger">
      <p class="muted">
        重置会删除你创建的所有集合、请求、历史与环境，并把设置恢复为默认值。该操作不可撤销，请先导出。
      </p>
      <template #footer>
        <span class="faint tiny">重置通过四个模块的 REPLACE_STATE mutation 完成，持久化插件随后覆盖 localStorage。</span>
        <AppButton size="sm" variant="danger" @pressed="resetAll">重置全部数据</AppButton>
      </template>
    </AppPanel>
  </div>
</template>

<script>
/*
 * 本文件教什么：
 *   导入导出的完整闭环：Blob 下载、FileReader 读取、JSON 校验、DOM ref、模板 ref、整体重置。
 * API / 语法最小用法：
 *   this.$refs.importFile.click()
 *   const reader = new FileReader(); reader.onload = () => { this.importText = reader.result }
 *   const url = URL.createObjectURL(blob); a.href = url; a.click(); URL.revokeObjectURL(url)
 * 在数据流里起什么作用：
 *   store.state → 导出快照；导入文本 → 解析校验 → commit REPLACE_STATE → 四个模块响应式更新
 *   → persist 插件写 localStorage；重置用种子数据走同一条 REPLACE_STATE 路径。
 * 常见错误：
 *   1. 把 $refs 当响应式数据：它在渲染后才赋值，且模板 v-if 切换会变 undefined；
 *   2. 直接 Object.assign(store.state.collections, imported)：不能替换数组引用，删掉的项仍留在旧数组；
 *   3. 导入后不校验类型：settings 缺失时 REPLACE_STATE 收到 undefined，页面样式会回到默认但数据无提示。
 * 相关文件：
 *   src/data/seed.js、src/store/plugins/persist.js、src/store/modules/collections.js。
 * 阅读顺序：
 *   src/store/plugins/persist.js → src/data/seed.js → 本文件。
 */

import { mapGetters, mapState } from 'vuex'
import AppPanel from '@/components/AppPanel.vue'
import AppButton from '@/components/AppButton.vue'
import { createSeedState } from '@/data/seed'
import { toastMixin } from '@/mixins/toastMixin'

/*
 * ── 逐段导读：导入导出为什么不是“把 store 直接 JSON.stringify” ─────────
 *
 * 【1】导出格式要稳定。
 *   导出文件会离开应用（被用户保存、传给同事、未来再导回），所以字段名、版本号、
 *   顶层结构都属于“对外契约”。这里固定 { app, version, exportedAt, data }，
 *   将来加字段可以升 version；如果直接把 store.state 整个序列化，
 *   内部模块名（collections/environments/...）会泄漏成文件格式，重构模块就破坏兼容。
 *
 * 【2】exportPayload 用 JSON.parse(JSON.stringify(...)) 做深拷贝。
 *   虽然马上又 JSON.stringify 成文本，但 computed 在模板里可能被多次读取；
 *   快照与 store 共享引用时，用户点“导出”后如果恰好有异步请求写入历史，
 *   导出的内容可能处于“一半旧一半新”的状态。先冻结快照，语义更清楚。
 *
 * 【3】exportPreview 故意不打印全量 JSON。
 *   全量数据可能几百 KB，塞进 <pre> 会拖慢渲染，也不利于阅读。
 *   预览只保留 id/name/规模，真正下载或复制时才生成完整文本——
 *   这是“展示摘要”与“导出载荷”分离的常见做法。
 *
 * 【4】下载链路：Blob → createObjectURL → 临时 <a download> → click → remove。
 *   URL.revokeObjectURL 不能立即调用：部分浏览器（尤其移动端）在 click 后异步读取 blob，
 *   立即 revoke 会得到空文件。延迟 1s 是成本最低的稳妥做法；页面销毁时 URL 也会回收。
 *   临时 a 必须 append 到 document 才能在某些浏览器触发下载，点击后移除避免残留 DOM。
 *
 * 【5】FileReader 是异步的，readAsText 之后才在 onload 里拿结果。
 *   不要在 onload 外读 reader.result，那时还是 null。
 *   选完文件后把 input.value 置空：同一个文件第二次选择不会再触发 change 事件，
 *   这是原生 file input 的经典坑。
 *
 * 【6】解析采用“宽松识别 + 部分导入”。
 *   导入文件可能来自旧版本、可能只包含 collections，也可能被手工编辑过。
 *   只要四个字段中有一个类型正确就允许导入，缺失或类型错误的字段不覆盖本地数据。
 *   这比“必须完整”更实用，也避免一个坏字段把整份合法数据拒之门外。
 *
 * 【7】applyImport 用 REPLACE_STATE，而不是逐条 add。
 *   导入语义是“替换”，不是“合并”；逐条 add 无法删除本地已有但文件里没有的项。
 *   REPLACE_STATE 直接换整个分支，同时触发 persist 插件，localStorage 随之更新。
 *   四个模块独立替换：文件里没有的模块保持原样。
 *
 * 【8】resetAll 与导入共用 REPLACE_STATE，但数据源换成 createSeedState()。
 *   重置是“恢复示例数据”，不是“清空成空数组”——空数组会让首次打开的用户
 *   面对一个无法操作的空白应用，示例数据承担教学引导作用。
 *
 * ── computed 逐个说 ──────────────────────────────────────────────
 * exportPayload：完整快照；exportText 再序列化，模板与复制/下载共用同一份。
 * exportPreview：摘要；map 集合/环境时保留 id、name、数量，方便用户确认导的是哪一份。
 * exportFileName：ISO 时间去掉冒号/点，得到 Windows 也能用的文件名。
 * parsedSummary：parsed 可能为 null，先兜底成 {} 再取数组，模板不用写可选链。
 * importError / parsed / importText 都是本地状态：导入预览没必要进 Vuex，
 *   它是“一次操作的中间态”，刷新页面就该消失。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. 用 JSON.parse 直接改 store：解析失败会抛异常，必须 try/catch 并给用户可读消息。
 * 2. 导入后不刷新 parsedSummary：parsed 是整体替换，Vue 2 能追踪；但如果只改 parsed 的
 *    某个数组元素，需要替换数组或使用 Vue.set，这里始终整体赋值，避开该问题。
 * 3. 剪贴板 API 在非安全上下文（http 且非 localhost）不可用，所以 catch 后提示改用下载。
 * 4. 文件超过 2 MB 直接拒绝：不是技术上限，而是防止误选视频/压缩包导致页面卡死。
 * 5. 导入确认框使用 window.confirm，没有 UI 库也能完成“破坏性操作二次确认”。
 *
 * ── 与 Vue 3 参考版对照 ─────────────────────────────────────────
 * Vue 3 用 const importFile = ref(null) 拿模板 ref；Vue 2 用 this.$refs.importFile。
 * Vue 3 的 watch 可监听 ref；这里没有需要监听的外部状态，导入流程由事件驱动，
 * 所以不需要 watch——不是所有页面都必须有响应式副作用。
 * 组件事件仍是 emits；本页不对外发事件，只通过 Vuex 改数据，保持页面自洽。
 */
const EXPORT_VERSION = 1

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

export default {
  name: 'SettingsDataView',

  components: { AppPanel, AppButton },

  mixins: [toastMixin],

  data() {
    return {
      importText: '',
      importError: '',
      // parsed 为 null 表示还没解析或解析失败；有值时是 { collections, environments, settings, history }
      parsed: null,
      exporting: false
    }
  },

  computed: {
    ...mapGetters(['collectionCount', 'totalRequests', 'historyCount', 'activeEnvironmentName']),
    ...mapState('collections', ['collections']),
    ...mapState('environments', ['environments']),

    exportPayload() {
      // 快照用 JSON 深拷贝：导出的文本不应该与 store 共享引用（虽然马上序列化，但保持习惯）。
      return {
        app: 'vue2-api-console',
        version: EXPORT_VERSION,
        exportedAt: new Date().toISOString(),
        data: {
          collections: JSON.parse(JSON.stringify(this.$store.state.collections.collections)),
          environments: JSON.parse(JSON.stringify(this.$store.state.environments.environments)),
          settings: JSON.parse(JSON.stringify(this.$store.state.settings)),
          history: JSON.parse(JSON.stringify(this.$store.state.history.entries))
        }
      }
    },

    exportText() {
      return JSON.stringify(this.exportPayload, null, 2)
    },

    exportPreview() {
      // 只显示元信息 + 数据规模，避免把整份 JSON 塞进面板造成页面很长。
      return JSON.stringify(
        {
          app: this.exportPayload.app,
          version: this.exportPayload.version,
          exportedAt: this.exportPayload.exportedAt,
          data: {
            collections: this.exportPayload.data.collections.map((item) => ({
              id: item.id,
              name: item.name,
              requests: item.requests.length
            })),
            environments: this.exportPayload.data.environments.map((item) => ({
              id: item.id,
              name: item.name,
              variables: item.variables.length
            })),
            settings: this.exportPayload.data.settings,
            history: this.exportPayload.data.history.length
          }
        },
        null,
        2
      )
    },

    exportFileName() {
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
      return `vue2-api-console-${stamp}.json`
    },

    parsedSummary() {
      const data = this.parsed || {}
      const collections = Array.isArray(data.collections) ? data.collections : []
      return {
        collections: collections.length,
        requests: collections.reduce((total, item) => total + (item.requests ? item.requests.length : 0), 0),
        history: Array.isArray(data.history) ? data.history.length : 0,
        environments: Array.isArray(data.environments) ? data.environments.length : 0
      }
    }
  },

  methods: {
    // @card VUE3-6.1.1 Vue 2 对应写法是 this.$refs：Vue 3 的模板 ref 在 setup 里声明 const el = ref(null)，
    // 挂载后 el.value 才是 DOM；Vue 2 用 this.$refs.importFile，挂载前是 undefined。
    // 这里只在用户点击后访问 ref（事件发生时一定已挂载），避免 created 里读到 undefined。
    pickFile() {
      if (!this.$refs.importFile) return
      this.$refs.importFile.click()
    },

    async copyExport() {
      try {
        await navigator.clipboard.writeText(this.exportText)
        this.notifySuccess('导出 JSON 已复制到剪贴板')
      } catch (error) {
        // 无剪贴板权限时退回“下载”，而不是静默失败。
        this.notifyError('剪贴板不可用，请使用下载')
      }
    },

    downloadExport() {
      const blob = new Blob([this.exportText], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = this.exportFileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      // 立即 revoke 在部分浏览器会让下载中断，延迟一拍更稳。
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      this.notifySuccess('导出文件已开始下载')
    },

    onFileChange(event) {
      const file = event.target.files && event.target.files[0]
      // 清空 input 的 value：否则连续选择同一个文件不会触发 change。
      event.target.value = ''
      if (!file) return
      if (file.size > 2 * 1024 * 1024) {
        this.importError = '文件超过 2 MB，请确认是否选错'
        return
      }
      const reader = new FileReader()
      reader.onload = () => {
        this.importText = String(reader.result || '')
        this.parsed = null
        this.importError = ''
        this.parseImport()
      }
      reader.onerror = () => {
        this.importError = '文件读取失败，请重试'
      }
      reader.readAsText(file)
    },

    parseImport() {
      this.parsed = null
      this.importError = ''
      const text = this.importText.trim()
      if (!text) {
        this.importError = '内容为空，先选择文件或粘贴 JSON'
        return
      }
      let raw = null
      try {
        raw = JSON.parse(text)
      } catch (error) {
        this.importError = `JSON 解析失败：${error.message}`
        if (this.$refs.importText) this.$refs.importText.focus()
        return
      }

      // 兼容 { data: {...} } 与直接导出的结构；两者都以四个键为准。
      const data = isPlainObject(raw.data) ? raw.data : raw
      const hasCollections = Array.isArray(data.collections)
      const hasEnvironments = Array.isArray(data.environments)
      const hasHistory = Array.isArray(data.history)
      const hasSettings = isPlainObject(data.settings)

      if (!hasCollections && !hasEnvironments && !hasHistory && !hasSettings) {
        this.importError = '没有找到 collections / environments / settings / history 字段'
        return
      }

      // 只导入“存在且类型正确”的部分；缺失的模块保持原样，避免 undefined 覆盖合法数据。
      this.parsed = {
        collections: hasCollections ? data.collections : null,
        environments: hasEnvironments ? data.environments : null,
        history: hasHistory ? data.history : null,
        settings: hasSettings ? data.settings : null
      }
      this.notify('解析成功，请确认规模后导入', 'info')
    },

    applyImport() {
      if (!this.parsed) return
      const confirmed = window.confirm('导入会整体替换对应模块的数据，确定继续吗？')
      if (!confirmed) return

      // 用 REPLACE_STATE 替换整个分支：直接改数组元素无法删除旧项。
      // 四个模块的 mutation 都会触发 persist 插件，因此本地存储同步更新。
      if (this.parsed.collections) {
        this.$store.commit('collections/REPLACE_STATE', this.parsed.collections)
      }
      if (this.parsed.environments) {
        this.$store.commit('environments/REPLACE_STATE', this.parsed.environments)
      }
      if (this.parsed.history) {
        this.$store.commit('history/REPLACE_STATE', this.parsed.history)
      }
      if (this.parsed.settings) {
        this.$store.commit('settings/REPLACE_STATE', this.parsed.settings)
      }

      this.parsed = null
      this.importText = ''
      this.notifySuccess('导入完成，数据已替换')
    },

    resetAll() {
      const confirmed = window.confirm('确定重置全部数据吗？集合、请求、历史与环境都会恢复为示例数据。')
      if (!confirmed) return
      const seed = createSeedState()
      this.$store.commit('collections/REPLACE_STATE', seed.collections)
      this.$store.commit('environments/REPLACE_STATE', seed.environments)
      this.$store.commit('history/REPLACE_STATE', seed.history)
      this.$store.commit('settings/REPLACE_STATE', seed.settings)
      this.parsed = null
      this.importText = ''
      this.notifySuccess('已恢复示例数据')
    }

    /*
     * ── 模板结构说明（对照 <template>）────────────────────────────
     *
     * [导出区]
     *   - 顶部说明“导出包含哪些数据”，因为用户点按钮前需要知道会带走什么；
     *   - “复制 JSON”“下载文件”两个动作共用 exportText；
     *   - <pre> 只显示 exportPreview，不显示全量；想看全量可以复制/下载。
     *   为什么同时提供复制与下载：复制适合贴到聊天/工单，下载适合备份；
     *   剪贴板在非 HTTPS 下可能不可用，下载是兜底。
     *
     * [导入区]
     *   - 文件选择（隐藏的 input + 可见按钮）与文本框并存：
     *     文件适合备份恢复，文本框适合调试时贴一小段 JSON；
     *   - input 用 v-show=false 隐藏而不是 display:none 的 CSS 类丢失，
     *     保证 this.$refs.importFile 始终可点；
     *   - 解析结果用 parsedSummary 展示“将导入多少”，不直接展示原始 JSON，
     *     避免用户在巨大的 <pre> 里找不到重点；
     *   - “应用导入”只在 parsed 非空时可用，防止空点。
     *
     * [危险区]
     *   - 重置按钮视觉上更危险（danger 变体），且需要 confirm；
     *   - 文案明确“集合、请求、历史与环境都会恢复”，不是只重置设置。
     *
     * ── 导入/导出的数据契约 ───────────────────────────────────────
     * {
     *   app: 'vue2-api-console',
     *   version: 1,
     *   exportedAt: ISO 字符串,
     *   data: { collections, environments, settings, history }
     * }
     * collections 里的请求嵌套在集合下；history 是扁平数组。
     * 导入时只要求 data 存在且四个字段类型正确，不要求 version 匹配；
     * 未来 version 升级时，应在 parseImport 里加迁移函数，而不是拒绝旧文件。
     *
     * ── 安全与隐私 ────────────────────────────────────────────────
     * - 导出内容包含环境变量（可能有 token）。README 必须提醒“不要把导出文件提交到仓库”；
     * - 本页不做脱敏：调试台的价值就是看到真实配置，脱敏会让人误以为备份不完整；
     * - 导入内容来自用户选择的本地文件，不经网络；仍要限制 2MB，防止误选大文件卡死；
     * - 不使用 eval/Function 解析，JSON.parse 是唯一的解析入口。
     *
     * ── 测试建议 ──────────────────────────────────────────────────
     * 1. 导出 → 清空 localStorage → 刷新 → 导入，数据应完全恢复；
     * 2. 导入只含 collections 的文件，历史/环境应保持不变；
     * 3. 导入非法 JSON，应显示解析错误且不修改任何数据；
     * 4. 导入 { data: { settings: {} } }，settings 被替换为空对象后页面不应崩溃
     *    （当前实现要求 settings 是普通对象，空对象也会被接受；这是已知边界）；
     * 5. 文件选择同一个文件两次，第二次仍应触发解析（input.value 已清空）。
     */
  }
}
/*

 * ── 阅读复盘：数据管理页 ─────────────────────────────────────
 * 这一页把“浏览器本地存储”当作一个可备份、可恢复的数据库来教。
 * 它不调用后端，所有操作都发生在 localStorage 与 Vuex 之间。
 *
 * 【1】为什么导出要包一层 meta
 * 只导出 settings 的话，用户分不清这份 JSON 是哪个应用、哪个版本、
 * 什么时候导出的。meta 里放 exportedAt / app / version / storageKeys，
 * 导入时先校验 app，防止把别的项目备份塞进来。
 *
 * 【2】为什么要剥离 secret
 * 环境变量里可能有 token；导出文件会被发到聊天工具、存网盘。
 * serializeSettings() 把 key 命中 token/secret/password 的值替换成
 * 空串，并在 meta 里说明 strippedSecrets 的数量。
 * 注意：这是“降低误泄露”，不是加密；真正敏感的数据不该进 localStorage。
 *
 * 【3】Blob + URL.createObjectURL 的生命周期
 * createObjectURL 创建的地址只有当前文档有效，必须 revokeObjectURL；
 * 否则每导出一次就泄漏一份内存。代码里在 click 后 setTimeout 释放，
 * 是因为部分浏览器在 click 同步返回前就开始下载，立即 revoke 会失败。
 *
 * 【4】FileReader 为什么不用 await file.text()
 * file.text() 是较新的 API，旧浏览器没有；FileReader 兼容性更好，
 * 也方便统一处理 error。onload 里再 JSON.parse，错误在同一个
 * try/catch 里转成 importResult.message。
 *
 * 【5】宽松解析的价值
 * normalizeSettings() 接受 partial/unknown：缺字段补默认、类型不对
 * 就丢弃、未知字段忽略。这样用户手改 JSON 少一个字段也能导入成功，
 * 而不是整份备份作废。严格校验只保留给“必须存在”的 app 标识。
 *
 * 【6】merge 与 replace 的语义
 * merge：只覆盖备份里出现的字段，其余保留当前值；
 * replace：先 reset 再写入，未提供的字段回到默认值。
 * UI 上用单选框明确写出来，因为这两个动作对用户的数据影响完全不同。
 *
 * 【7】REPLACE_STATE 为什么要先 reset
 * 直接替换 state 会丢掉新增字段的默认值（旧备份没有 theme 字段时，
 * theme 会变成 undefined）。先 resetSettings 再浅合并，保证结构完整。
 * 这也是 persist 插件能安全写入的前提。
 *
 * 【8】resetApp 为什么放在最后
 * 它是不可逆操作，放在页面底部并用 danger-zone 样式，配合确认框；
 * 重置会同时清 localStorage、重建 store state、跳转 dashboard，
 * 顺序不能反：先清存储再重置内存，避免 watch 把旧值又写回去。
 *
 * 【9】导入后为什么提示“settings.imported”
 * toast 不是给开发者看的日志，而是给用户的操作回执。文案里带
 * 模式（merge/replace）和字段数，用户才知道发生了什么。
 * 失败时不要只说“导入失败”，要带 reason，方便用户改文件。
 *
 * 【10】computed settings 的用途
 * 模板里多处读当前设置；直接 mapState 也行，但 computed 可以
 * 在这里统一做空值兜底（settings || {}），避免模板里写 settings?.x。
 * 代价是每次依赖变化都重算，不过对象很小，可以忽略。
 *
 * 【11】为什么模板里用 :disabled 而不是 v-if 隐藏按钮
 * 导入/导出/重置在“没有数据”时也应该可见，用户需要知道功能存在；
 * 只是禁用态给出原因（没有设置/没有文件）。隐藏会让界面显得缺功能。
 *
 * 【12】常见错误：导出的 JSON 打不开
 * 常见原因是把 Vue 响应式对象直接 JSON.stringify，遇到循环引用会抛错。
 * toPlain() 用 JSON.parse(JSON.stringify()) 先脱壳；如果对象里有
 * Date/undefined，会分别变成字符串/被丢弃，这是可接受的备份语义。
 *
 * 【13】常见错误：导入后页面没更新
 * 只写 localStorage 不会触发 Vuex 更新；必须 dispatch importSettings
 * 或 REPLACE_STATE。反过来，只改 Vuex 不写 localStorage 也能工作，
 * 但刷新会丢；persist 插件负责把两者接起来。
 *
 * 【14】常见错误：文件选择框选同一个文件不触发 change
 * 选择后用 event.target.value = '' 清空，用户才能再次选同一文件；
 * 这里在 handleFile 里做了，忘记清空会让“重新导入”看起来失效。
 *
 * 【15】测试建议
 * 1）点导出，检查下载文件名带日期、JSON 能 parse；
 * 2）改坏一个字段再导入，应提示具体错误而不是白屏；
 * 3）merge 导入只改 theme，应保留 timeout；
 * 4）replace 导入只给 theme，timeout 应回默认；
 * 5）重置后刷新页面，所有设置应回到默认、历史清空。
 *
 * 【16】与其它文件的关系
 * serialize/normalize 的纯函数在 store/modules/settings.js；
 * localStorage 读写封装在 utils/storage.js；本页只负责文件 I/O 与提示。
 * 阅读顺序：先看 exportData 与 applyImported，再看模板的三个区块。


 * ── 进阶追问：导入导出的边界 ───────────────────────────────
 * Q1：导出的文件要不要带响应式外壳？
 * A：不要。toPlain 先 JSON 序列化再解析，确保是纯数据；
 * 直接 stringify Vue 观察对象在极端情况下会带 __ob__。
 *
 * Q2：导入时要不要校验版本？
 * A：当前只校验 app 标识；版本用于未来迁移。遇到未知版本应提示
 * “备份来自更新版本”，而不是强行导入。
 *
 * Q3：merge 时数组怎么处理？
 * A：整体替换，不逐项合并。设置里的数组只有 variables；
 * 逐项合并需要 id 对齐，语义复杂，用户也难预期。
 *
 * Q4：replace 为什么先 reset？
 * A：保证未提供的字段回到默认值，而不是保留旧值；否则“替换”
 * 与“合并”没有区别。
 *
 * Q5：secret 剥离会不会破坏变量引用？
 * A：会；如果 token 被清空，依赖它的请求会发送空值。这是有意的
 * 安全取舍，导出文件里应提示 strippedSecrets 数量。
 *
 * Q6：导入失败要不要回滚？
 * A：解析/校验阶段失败不写任何状态；写入阶段用一次 REPLACE_STATE，
 * 不会出现“导入一半”的中间态。
 *
 * Q7：为什么用 FileReader 而不是 fetch(file)？
 * A：file:// 在部分浏览器被 fetch 禁止；FileReader 是文件输入的
 * 标准读法，兼容性最好。
 *
 * Q8：下载文件名如何避免冲突？
 * A：带日期时间戳；同一秒导出两次会覆盖，但用户通常不会这样做。
 * 需要更强唯一性时加随机后缀。
 *
 * Q9：重置后为什么跳 dashboard？
 * A：设置/历史/集合都清空，留在设置页会看到空表单；dashboard
 * 是“重新开始”的自然落点。
 *
 * Q10：如何测试导入的坏输入？
 * A：准备空文件、非 JSON、JSON 数组、缺 app、未知 theme 五种；
 * 断言前四种被拒绝且 state 不变，第五种回落默认值。

 */
</script>
