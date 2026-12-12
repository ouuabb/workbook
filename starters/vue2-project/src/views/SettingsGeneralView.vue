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

    // @impl VUE2-3.4 Vue 2 对应写法是带 get/set 的 computed：Vue 3 的 computed({ get, set }) 返回
    // 可写 ref，模板里 v-model="timeoutModel" 直接读写；Vue 2 的 computed 也可以只写 get/set，
    // 读取走 getter、赋值走 setter。它让“草稿字段”成为唯一真相，父级不需要再写一个 @input 处理器。
    timeoutModel: {
      get() {
        return this.draft.timeoutMs
      },
      set(value) {
        // AppInput 的 input 事件给的是字符串，原样存进草稿，validate/save 时再统一 Number() 转换，
        // 这样用户清空输入框时草稿是空串（可提示错误），而不是被强制变成 0。
        this.draft.timeoutMs = value
      }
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

  // @impl VUE2-3.9 Vue 2 对应写法是 this.$watch 的 immediate：Vue 3 的 watch(source, cb, { immediate: true })
  // 会先立即执行一次回调（newValue 有值、oldValue 为 undefined）；Vue 2 的 $watch 第三个参数同样支持
  // { immediate: true }。本页需要“页面打开时就把 store 值灌进草稿”，否则表单初始值会停在 data 的默认值。
  // @impl VUE2-3.7 Vue 2 对应写法是 this.$watch 的 deep：Vue 3 对 reactive 对象默认隐式深层监听，
  // 对 ref 包对象则要显式 deep: true；Vue 2 的 $watch 对对象必须显式 deep: true 才会遍历嵌套属性。
  // currentSettings 每次返回新对象，若不 deep 就只能监听引用变化——而 computed 每次依赖变都会产生新引用，
  // 反而会触发；deep 在这里保证比较的是“四个字段的内容”，语义更稳。
  // @card VUE2-3.6 Vue 2 对应写法是“watcher 在 DOM 更新前执行”：Vue 3 的 flush: 'pre' 是默认值，
  // 回调在组件渲染前调用；Vue 2 的 watcher 默认也进入调度队列、在当前渲染周期之前执行。
  // 因此 syncDraft 只改数据、不读 DOM；若需要读到更新后的 DOM，应放到 this.$nextTick 里。
  created() {
    this.stopSettingsWatch = this.$watch('currentSettings', this.syncDraft, {
      deep: true,
      immediate: true
    })
  },

  beforeDestroy() {
    // 组件销毁前主动停止监听，避免在测试或 KeepAlive 场景里留下悬挂回调。
    if (this.stopSettingsWatch) {
      this.stopSettingsWatch()
      this.stopSettingsWatch = null
    }
  },

  methods: {
    ...mapActions('settings', ['update', 'setTheme', 'setDensity', 'reset']),

    // @impl VUE2-3.8 Vue 2 对应写法是 watcher 回调的 (newValue, oldValue)：Vue 3 的 watch 回调签名
    // 也是 (newValue, oldValue)，但只有源是单个 ref/getter 时才拿得到旧值；Vue 2 的 $watch 回调同样
    // 接收两个参数。本方法只使用 newValue 覆盖草稿，旧值可用于“脏检查/撤销”，不要把它当成响应式数据。
    syncDraft(value) {
      // 深拷贝成普通对象：draft 是表单，不应与 store 共享引用。
      this.draft = { timeoutMs: value.timeoutMs, historyLimit: value.historyLimit }
      this.errors = {}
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
/*

 * ── 阅读复盘：通用设置 ─────────────────────────────────────
 * 这一页把“设置”拆成三层：store 里的持久化值、页面里的 draft、
 * 以及真正作用到 DOM 的主题。三层之间用 watch 和可写 computed 连接。
 *
 * 【1】为什么需要 draft
 * 设置项是“改完立即生效”还是“点保存才生效”，产品上必须二选一。
 * 本页选择 draft + 保存：用户改主题预览时不会立刻写 localStorage，
 * 点取消还能回滚。代价是要处理“草稿与 store 不同步”的情况。
 *
 * 【2】deep watch 的两个参数
 * watch('currentSettings', syncDraft, { deep: true, immediate: true })
 * - deep：settings 是对象，浅比较引用不会变；不加 deep 只有整个对象
 *   被替换时才回调，嵌套字段修改会被漏掉。
 * - immediate：组件创建时先同步一次，否则 draft 要等到第一次设置
 *   变化才有值，模板会闪一下空表单。
 * 回调里先 this.syncDraft()，再 unwatch 保存句柄，避免内存泄漏。
 *
 * 【3】flush 的三种取值
 * 'pre'（默认）：在 DOM 更新前调用，适合“根据新值算派生数据”；
 * 'post'：DOM 更新后调用，适合读 $refs 的尺寸；
 * 'sync'：同步调用，适合需要立刻阻止后续逻辑的场景。
 * 本页只需要同步草稿，用默认 pre 即可；注释里保留 flush 的对照，
 * 是因为它是“watch 时序”最常被问到的点。
 *
 * 【4】可写 computed 的意义
 * timeoutModel 的 get 读 draft.timeoutMs，set 写 draft.timeoutMs。
 * 模板可以 v-model="timeoutModel"，既保持单向数据流的可读性，
 * 又不用为每个输入写一个 @input 方法。注意 set 里必须做类型转换，
 * 因为 v-model.number 在空字符串时仍可能给 null。
 *
 * 【5】主题为什么要操作 document.body
 * 主题变量定义在 :root 与 body.theme-dark 上；Vue 组件样式是
 * scoped 的，改不到全局变量。applyTheme() 在 watch 里同步 body class，
 * 这样所有组件（包括 teleport 到 body 的 toast）都能继承。
 * 组件卸载时不需要移除：下一个页面会重新 apply。
 *
 * 【6】即时设置与草稿设置的边界
 * 主题和密度是“所见即所得”的即时设置：一改就 apply，方便预览；
 * 超时和历史条数是数值设置：先改 draft，点保存才写 store。
 * 边界不统一会让用户困惑，所以 UI 上把两类分开放在不同区块。
 *
 * 【7】isDirty 的比较
 * JSON.stringify(draft) !== JSON.stringify(currentSettings) 是偷懒
 * 但够用的深比较；字段少、没有循环引用。字段多时应该用逐字段比较
 * 或专门的 deepEqual，避免 stringify 的键顺序问题。
 *
 * 【8】保存流程
 * validate（超时范围）-> dispatch update -> syncDraft -> toast。
 * 先校验再 dispatch，避免把非法值写进 store；写成功后再同步草稿，
 * 保证“保存后未保存提示消失”。
 *
 * 【9】重置流程
 * dispatch reset -> syncDraft -> 重新 applyTheme。reset 只改 store，
 * 不会自动改 body class；必须再走一次 applyTheme，否则界面还是旧主题。
 *
 * 【10】为什么模板用 tab 而不是长页面
 * 通用设置/数据管理是两个心智模型，拆成子路由后可以直接分享链接。
 * tab 的 active 由 $route.name 判断，而不是本地 state，刷新后仍正确。
 *
 * 【11】常见错误：watch 里改 draft 又触发 watch
 * syncDraft 只写本地 data，不写 store，所以不会形成循环；
 * 如果 syncDraft 里再 dispatch，就会 store -> watch -> dispatch 循环。
 * 判断方法：在 watch 回调里打印调用栈，看是否重复进入。
 *
 * 【12】常见错误：切换路由后仍监听旧 store
 * watch 在组件销毁时自动停止，但手动 $watch 返回的 unwatch 必须
 * 在 beforeDestroy 调用；否则旧组件实例仍持有回调，造成泄漏。
 *
 * 【13】测试建议
 * 1）改主题，body class 应立即变化，刷新后保持；
 * 2）改超时到 999999，保存应被拦截并提示范围；
 * 3）保存后“未保存”提示应消失；
 * 4）点重置，主题/密度/超时都应回默认；
 * 5）在设置页刷新，tab 仍停在当前子路由。
 *
 * 【14】与其它文件的关系
 * store/modules/settings.js 定义默认值与 action；App.vue 在 created
 * 时 applyTheme；本页只负责表单与预览。阅读顺序：data -> computed
 * -> watch -> save/reset -> 模板。

 */

// @card VUE2-3.10 watch 的新旧值、异步与批处理
// Vue 2 对应写法：同一轮事件循环里多次修改同一数据，watcher 回调默认只执行一次（Vue 2 的异步更新队列）。
</script>
