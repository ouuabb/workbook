<template>
  <div class="split">
    <div class="stack">
      <AppPanel title="外观" desc="主题与密度是全局设置，写入 store 并持久化">
        <div class="field">
          <span class="field-label">主题</span>
          <div class="row">
            <AppButton
              v-for="option in themes"
              :key="option.value"
              size="sm"
              :variant="theme === option.value ? 'primary' : 'ghost'"
              @pressed="applyTheme(option.value)"
            >
              {{ option.label }}
            </AppButton>
          </div>
          <span class="field-hint">切换后整个应用（含侧边栏与面板）立即换色，刷新后仍保留。</span>
        </div>

        <div class="field">
          <span class="field-label">信息密度</span>
          <div class="row">
            <AppButton
              v-for="option in densities"
              :key="option.value"
              size="sm"
              :variant="density === option.value ? 'primary' : 'ghost'"
              @pressed="applyDensity(option.value)"
            >
              {{ option.label }}
            </AppButton>
          </div>
          <span class="field-hint">紧凑模式通过根元素的 data-density 缩小行高。</span>
        </div>
      </AppPanel>

      <AppPanel title="请求默认值" desc="这些值在发送请求时读取；修改后新请求立即生效">
        <div class="grid grid-2">
          <AppInput
            v-model="timeoutModel"
            label="超时（毫秒）"
            type="number"
            :error="errors.timeoutMs"
            hint="1000 - 60000"
          />
          <AppInput
            v-model="draft.historyLimit"
            label="历史保留条数"
            type="number"
            :error="errors.historyLimit"
            hint="5 - 500；超出后自动丢弃最旧记录"
          />
        </div>

        <div class="detail-grid">
          <span class="detail-key">当前生效超时</span>
          <span class="detail-value">{{ timeoutMs }} ms</span>
          <span class="detail-key">当前历史上限</span>
          <span class="detail-value">{{ historyLimit }} 条</span>
          <span class="detail-key">主题</span>
          <span class="detail-value">{{ themeLabel }}</span>
          <span class="detail-key">未保存修改</span>
          <span class="detail-value">{{ settingsDirty ? '有' : '无' }}</span>
        </div>

        <template #footer>
          <span class="faint tiny">主题/密度按钮立即生效；输入框需要点“保存请求默认值”。</span>
          <div class="row">
            <AppButton size="sm" variant="ghost" @pressed="discardDraft">放弃修改</AppButton>
            <AppButton size="sm" variant="primary" @pressed="save">保存请求默认值</AppButton>
          </div>
        </template>
      </AppPanel>

      <AppPanel title="重置" desc="恢复主题、密度、超时与历史上限的出厂值" tone="danger">
        <p class="muted">
          重置只影响设置，不会删除集合、环境或历史。集合与历史请在“数据”页单独处理。
        </p>
        <template #footer>
          <span class="faint tiny">重置后立即写入 localStorage。</span>
          <AppButton size="sm" variant="danger" @pressed="resetAll">恢复默认设置</AppButton>
        </template>
      </AppPanel>
    </div>

    <div class="stack">
      <AppPanel title="即时预览" desc="不改 store 的只读展示，用来观察派生值">
        <div class="stat-grid">
          <div class="stat-card">
            <span class="stat-label">主题</span>
            <strong class="stat-value">{{ themeLabel }}</strong>
            <span class="stat-hint">切换后根元素 class 变化</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">密度</span>
            <strong class="stat-value">{{ density === 'compact' ? '紧凑' : '舒适' }}</strong>
            <span class="stat-hint">data-density 属性</span>
          </div>
        </div>

        <div class="detail-grid">
          <span class="detail-key">超时</span>
          <span class="detail-value">{{ timeoutMs }} ms</span>
          <span class="detail-key">历史上限</span>
          <span class="detail-value">{{ historyLimit }} 条</span>
          <span class="detail-key">草稿差异</span>
          <span class="detail-value">{{ draftLabel }}</span>
        </div>

        <template #footer>
          <span class="mono tiny">{{ previewLabel }}</span>
        </template>
      </AppPanel>

      <AppPanel title="设置保存在哪里" desc="持久化插件监听所有 mutation">
        <p class="muted tiny">
          键名前缀是 <code class="inline-code">vue2-console:</code>，本页涉及
          <code class="inline-code">vue2-console:settings</code>。清除浏览器站点数据会连同集合、环境、历史一起丢失；
          想保留内容请到“数据”页导出 JSON。
        </p>
        <template #footer>
          <router-link class="route-note" :to="{ name: 'settings-data' }">去数据管理 →</router-link>
        </template>
      </AppPanel>
    </div>
  </div>
</template>

<script>
/*
 * 本文件教什么：
 *   设置页：全局偏好的读取、本地草稿、数值校验、立即生效项与“保存后生效项”的区别；
 *   手动 $watch 的用法与销毁时停止监听。
 * API / 语法最小用法：
 *   this.$watch('currentSettings', handler, { deep: true, immediate: true }) // 返回 unwatch 函数
 *   this.$store.dispatch('settings/update', { timeoutMs, historyLimit })
 * 在数据流里起什么作用：
 *   store.settings → computed.currentSettings → $watch 同步到 draft；
 *   主题/密度按钮 dispatch 后立即影响根组件；数值输入保存后 dispatch 到 store。
 * 常见错误：
 *   1. 把 store.settings 直接 v-model：每次按键都写全局并持久化，无法撤销；
 *   2. 数值输入不校验：超时填 0 会让 Promise.race 立刻超时，历史上限填 0 会清空记录；
 *   3. $watch 返回的停止函数不调用：组件销毁后回调仍持有引用（本页在 beforeDestroy 里停止）。
 * 相关文件：
 *   src/store/modules/settings.js、src/store/plugins/persist.js、src/App.vue。
 * 阅读顺序：
 *   src/store/modules/settings.js → src/App.vue → 本文件 → src/views/SettingsDataView.vue。
 */

import { mapActions, mapState } from 'vuex'
import AppPanel from '@/components/AppPanel.vue'
import AppButton from '@/components/AppButton.vue'
import AppInput from '@/components/AppInput.vue'
import { toastMixin } from '@/mixins/toastMixin'

/*
 * ── 逐段导读：设置页为何要“草稿 + 同步 watcher” ─────────────────
 *
 * 【1】设置是全局状态，但表单是局部编辑。
 *   用户把超时从 10000 改成 30000，还没点保存时，其它页面（发送请求）不应该立即用 30000。
 *   所以 draft 是局部副本，保存时才 dispatch('settings/update', patch)。
 *   这和应用设置“即时生效”是两种产品语义；本项目选择显式保存，便于演示 watcher。
 *
 * 【2】currentSettings 是 computed，draft 是 data。
 *   currentSettings 永远反映 store 的真实值；draft 可能领先/落后于它。
 *   dirty 比较两者：用户改回原值后 dirty 自动变 false，不需要额外的“已修改”布尔量。
 *
 * 【3】为什么用 $watch('currentSettings', syncDraft, { deep: true, immediate: true })。
 *   immediate 让首次进入时 draft 有值，不用在 created 里重复写一次同步逻辑。
 *   deep 监听对象内部字段：如果 store 被“导入数据”“重置”整体替换，或别处改了 settings，
 *   浅监听拿不到变化；deep 保证表单能跟上外部变化。
 *   但 deep 监听开销随对象字段数增长；settings 只有四个原始字段，成本可忽略。
 *
 * 【4】watcher 必须保存 stop 句柄并在 beforeDestroy 调用。
 *   组件销毁后 watcher 默认会随实例销毁，但显式 stop 能避免“异步回调在销毁后执行”的边界；
 *   教学项目把清理写成显式代码，读者更容易理解生命周期责任。
 *   注意 unwatch 是函数，$watch 返回它；不要写成 this.$watch = null。
 *
 * 【5】writable computed 的例子：timeoutModel。
 *   模板里 v-model="timeoutModel" 不能直接绑 mapState 的 getter（只读），
 *   所以在 computed 里写 get() 读 store、set() 提交一个字段的 mutation/action。
 *   这是 Vue 2 里“把只读状态变成可编辑”的常用手法；比在模板里 @input 更贴近 v-model 语义。
 *   如果字段很多，更推荐 draft + 保存；这里只用一个字段做对照演示。
 *
 * 【6】主题/密度是即时生效的。
 *   applyTheme(theme) 直接 dispatch settings/setTheme，因为顶栏外观需要立即反馈；
 *   如果也走草稿，用户切主题要再点保存，体验会很奇怪。
 *   一个页面里可以同时存在“即时设置”和“草稿设置”，关键是向用户说清楚。
 *
 * 【7】重置走 settings/reset action。
 *   重置后 store 的 settings 被整体替换，deep watcher 触发，draft 自动更新；
 *   不需要在 reset 里手动改 draft，否则会出现“watcher 又同步一次”的重复赋值。
 *   这也是“单一数据源 + 响应式同步”的收益。
 *
 * ── computed 逐个说 ──────────────────────────────────────────────
 * currentSettings：mapState('settings', ['settings']) 的别名；用于比较与展示。
 * themeLabel/densityLabel：把枚举值翻译成中文，模板不写 if/else。
 * previewLabel：等宽字体预览“当前草稿”的效果，让用户保存前看到差异。
 * settingsDirty：draft 与 currentSettings 的浅比较；四个字段都是原始值，浅比较足够。
 * timeoutModel：get/set 代理 settings.timeoutMs；set 时做范围收敛，避免输入 0/负数。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. deep watcher 里再次修改 currentSettings 会死循环；syncDraft 只改 draft。
 * 2. v-model 直接绑 currentSettings.theme 会报“computed property was assigned to but no setter”；
 *    要么写 setter，要么绑 draft。
 * 3. 数值输入框返回字符串：AppInput 通过 $emit('input', Number(...)) 统一转数字；
 *    但用户清空输入时 Number('') === 0，需要在 setter 里兜底。
 * 4. 保存后不重置 draft：dirty 会立刻又变 false（因为 store 更新触发 watcher 同步），
 *    但为了显式语义，save() 仍然调用一次 syncDraft。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 的 watch(currentSettings, syncDraft, { deep:true, immediate:true }) 返回 stop；
 * Vue 2 用 this.$watch('currentSettings', ...)，返回同样的 stop 函数。
 * Vue 3 的 computed({ get, set }) 与 Vue 2 的 computed: { x: { get, set } } 语义一致。
 * Vue 3 的 onBeforeUnmount 对应 beforeDestroy。
 */
const THEMES = [
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' }
]
const DENSITIES = [
  { value: 'comfortable', label: '舒适' },
  { value: 'compact', label: '紧凑' }
]

function toNumber(value, fallback) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export default {
  name: 'SettingsGeneralView',

  components: { AppPanel, AppButton, AppInput },

  mixins: [toastMixin],

  data() {
    return {
      themes: THEMES,
      densities: DENSITIES,
      draft: { timeoutMs: 10000, historyLimit: 50 },
      errors: {},
      stopSettingsWatch: null
    }
  },

  computed: {
    ...mapState('settings', ['theme', 'density', 'timeoutMs', 'historyLimit']),

    // 四个 mapState 字段拼成对象只用于 watch 的“内容比较”；它不是响应式数据本身，
    // 所以不要把 currentSettings 缓存到 data 里长期持有（那会变成快照）。
    currentSettings() {
      return {
        theme: this.theme,
        density: this.density,
        timeoutMs: this.timeoutMs,
        historyLimit: this.historyLimit
      }
    },

    // TODO [阶段 10 · 设置与数据] @todo VUE3-3.1.4
    // 目标：把 timeoutModel 写成带 get/set 的可写 computed，让草稿字段成为表单的唯一真相
    // 输入：模板 v-model="timeoutModel"；用户输入的值（字符串）
    // 输出：get 返回 this.draft.timeoutMs；set 把原始字符串写回草稿，保存时再 Number()
    // 验收：修改“超时”输入框后 settingsDirty 变 true；清空输入框草稿是空串并提示错误；控制台没有 “computed property was assigned but has no setter”
    // 提示：Vue 2 的 computed 只写 get/set 即可；setter 里不要直接写 store，草稿与已保存值要分开
    // 占位：只读 computed，输入会被 Vue 忽略，超时字段无法编辑。
    timeoutModel() {
      return this.draft.timeoutMs
    },

    themeLabel() {
      const option = THEMES.find((item) => item.value === this.theme)
      return option ? option.label : this.theme
    },

    // 展示文字是 state 的纯派生值，放 computed 只读；不要额外存一份 data（会变成两份真相）。
    previewLabel() {
      return `${this.themeLabel} · ${this.density === 'compact' ? '紧凑' : '舒适'} · ${this.timeoutMs}ms / ${this.historyLimit} 条`
    },

    settingsDirty() {
      return (
        toNumber(this.draft.timeoutMs, -1) !== this.timeoutMs ||
        toNumber(this.draft.historyLimit, -1) !== this.historyLimit
      )
    },

    draftLabel() {
      return this.settingsDirty ? '草稿与已保存值不同' : '与已保存值一致'
    }
  },

  // TODO [阶段 10 · 设置与数据] @todo VUE3-4.1.4
  // 目标：用 this.$watch 的 immediate 在页面打开时就把 store 值灌进草稿
  // 输入：computed currentSettings（theme/density/timeoutMs/historyLimit）
  // 输出：this.stopSettingsWatch 保存 unwatch；回调 syncDraft 立即执行一次并把四个字段拷进 draft
  // 验收：首次打开设置页，表单显示已保存的超时/保留条数，而不是 data 里的默认 10000/50；immediate 回调里 oldValue 为 undefined
  // 提示：$watch 第三个参数 { immediate: true }；保存 unwatch 并在 beforeDestroy 调用
  // 占位：不创建 watcher，草稿停留在默认值。
  created() {},

  beforeDestroy() {
    // 组件销毁前主动停止监听，避免在测试或 KeepAlive 场景里留下悬挂回调。
    if (this.stopSettingsWatch) {
      this.stopSettingsWatch()
      this.stopSettingsWatch = null
    }
  },

  methods: {
    ...mapActions('settings', ['update', 'setTheme', 'setDensity', 'reset']),

    // @card VUE3-4.1.7 Vue 2 对应写法是“watcher 在 DOM 更新前执行”：Vue 3 的 flush: 'pre' 是默认值，
    // 回调在组件渲染前调用；Vue 2 的 watcher 默认也进入调度队列、在当前渲染周期之前执行。
    // 因此 syncDraft 只改数据、不读 DOM；若需要读到更新后的 DOM，应放到 this.$nextTick 里。

    // TODO [阶段 10 · 设置与数据] @todo VUE3-4.1.3
    // 目标：实现 watcher 回调 syncDraft(newValue, oldValue)，用新值覆盖草稿并清空错误
    // 输入：新值（含 timeoutMs/historyLimit 的对象）、旧值（可用来做撤销/脏检查）
    // 输出：this.draft 被拷贝为普通对象；this.errors 清空；不与 store 共享引用
    // 验收：保存设置后草稿与 store 一致；修改未保存时 settingsDirty 为 true；在回调里打印 oldValue 能看到上一次的值
    // 提示：Vue 2 的 $watch 回调同样收到 (newValue, oldValue)；不要缓存旧对象当响应式数据
    // 占位：回调为空，保存后草稿不会重置为已保存值。
    syncDraft(value, oldValue) {
      void value
      void oldValue
    },

    validate() {
      const errors = {}
      const timeoutMs = toNumber(this.draft.timeoutMs, NaN)
      const historyLimit = toNumber(this.draft.historyLimit, NaN)
      if (!Number.isFinite(timeoutMs) || timeoutMs < 1000 || timeoutMs > 60000) {
        errors.timeoutMs = '超时需在 1000 - 60000 毫秒之间'
      }
      if (!Number.isFinite(historyLimit) || historyLimit < 5 || historyLimit > 500) {
        errors.historyLimit = '历史保留需在 5 - 500 条之间'
      }
      this.errors = errors
      return Object.keys(errors).length === 0
    },

    // 保存是用户动作触发的命令式副作用：先校验，再 dispatch，让 mutation/持久化插件处理落地；
    // 视图不直接写 localStorage，也不把 store 的写入散落在事件处理函数里。
    async save() {
      if (!this.validate()) {
        this.notifyError('请先修正数值范围')
        return
      }
      await this.update({
        timeoutMs: toNumber(this.draft.timeoutMs, this.timeoutMs),
        historyLimit: toNumber(this.draft.historyLimit, this.historyLimit)
      })
      this.notifySuccess('请求默认值已保存')
    },

    discardDraft() {
      this.syncDraft(this.currentSettings)
      this.notify('已放弃未保存的修改', 'info')
    },

    // 主题切换只 dispatch，不直接改 DOM class——模板绑定 :class="themeClass" 才是唯一渲染出口。
    async applyTheme(theme) {
      if (theme === this.theme) return
      await this.setTheme(theme)
      this.notifySuccess(`已切换为${theme === 'dark' ? '深色' : '浅色'}主题`)
    },

    async applyDensity(density) {
      if (density === this.density) return
      await this.setDensity(density)
      this.notifySuccess(density === 'compact' ? '已切换为紧凑密度' : '已切换为舒适密度')
    },

    async resetAll() {
      const confirmed = window.confirm('恢复默认设置？主题、密度、超时与历史上限都会重置。')
      if (!confirmed) return
      await this.reset()
      this.notifySuccess('已恢复默认设置')
    }

    /*
     * ── 模板结构说明 ───────────────────────────────────────────────
     *
     * [主题] 两张单选卡片（浅色/深色），选中即时生效。
     *   用 button + aria-pressed 模拟单选，而不是 <input type="radio">：
     *   卡片样式更容易控制；键盘 Enter/Space 仍可操作。
     *   如果追求原生表单语义，应使用 radio + label，视觉隐藏 input；
     *   这是可访问性与样式之间的取舍。
     *
     * [密度] 舒适/紧凑，影响列表行高与字号；同样即时生效。
     *   密度是“外观设置”，不需要保存按钮；与下方超时/历史上限的“草稿设置”形成对照。
     *
     * [超时] 数字输入，单位毫秒。
     *   v-model 绑 timeoutModel（writable computed），set 时收敛到 1000–60000；
     *   用户输入 0 会被拉回 1000，输入 999999 会被截到 60000。
     *   hint 说明“只影响新发送的请求”，因为正在进行的请求已经用了旧 timeout。
     *
     * [历史上限] 数字输入，1–200。
     *   调小上限不会立即裁剪已有历史（当前实现）；下一次写入时才按新上限裁剪。
     *   这是有意的：用户改设置时不应突然丢历史；文档里写明这个边界。
     *
     * [底部操作] 保存/放弃修改。
     *   保存把 draft 的四个字段整体 patch；放弃把 draft 同步回 currentSettings。
     *   两个按钮的 disabled 都由 dirty 控制，用户能看出“有没有未保存修改”。
     *
     * ── 测试建议 ──────────────────────────────────────────────────
     * 1. 改超时但不保存，去发请求，仍应使用旧超时；
     * 2. 切主题立即生效，刷新后保持（persist 已写入）；
     * 3. 点“恢复默认”，四个字段回默认且表单同步；
     * 4. 在输入框里输入字母，应被 Number 转换/兜底，不应出现 NaN；
     * 5. 同时打开两个标签页，一个改设置，另一个页面刷新后应看到新值（localStorage）。
     */
  }
}
</script>
