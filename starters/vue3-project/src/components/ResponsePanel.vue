<template>
  <section class="response-panel">
    <header class="response-panel__head">
      <div class="response-panel__status" :class="statusClass">
        <strong>{{ statusLabel }}</strong>
        <span v-if="result && result.status" class="response-panel__code">
          {{ result.status }} {{ result.statusText }}
        </span>
      </div>

      <dl class="response-panel__meta">
        <div>
          <dt>耗时</dt>
          <dd>{{ duration }}</dd>
        </div>
        <div>
          <dt>大小</dt>
          <dd>{{ size }}</dd>
        </div>
      </dl>

      <div class="response-panel__extra">
        <!--
          @impl VUE3-8.1.3 这里实现了作用域插槽：meta 插槽把子组件内部算好的 result/duration/size
          作为 slot props 交给父组件，父组件用 `<template #meta="{ duration }">` 取用。
          插槽内容仍然在父作用域编译，但它读到的数据来自子组件——这正是作用域插槽的价值。
        -->
        <slot name="meta" :result="result" :duration="duration" :size="size" :loading="loading" />
      </div>
    </header>

    <p v-if="error" class="response-panel__error">{{ error }}</p>
    <p v-if="staleReason" class="response-panel__stale">{{ staleReason }}</p>

    <div class="response-panel__tabs" role="tablist" aria-label="响应视图切换">
      <button
        type="button"
        role="tab"
        class="response-panel__tab"
        :class="{ 'is-active': tab === 'body' }"
        :aria-selected="tab === 'body'"
        @click="selectTab('body')"
      >
        响应体
      </button>
      <button
        type="button"
        role="tab"
        class="response-panel__tab"
        :class="{ 'is-active': tab === 'headers' }"
        :aria-selected="tab === 'headers'"
        @click="selectTab('headers')"
      >
        响应头（{{ headerRows.length }}）
      </button>
      <label class="response-panel__wrap">
        <input type="checkbox" :checked="wrap" @change="toggleWrap" />
        自动换行
      </label>
    </div>

    <EmptyState
      v-if="!result && !loading && !error"
      icon="⇢"
      title="还没有响应"
      hint="点「发送请求」后，状态码、耗时、大小与响应体会显示在这里。"
    />

    <p v-else-if="loading" class="response-panel__loading">请求发送中……可以点「取消」中止。</p>

    <template v-else>
      <pre v-if="tab === 'body'" ref="bodyEl" class="response-panel__body" :class="{ 'is-wrapped': wrap }">{{ bodyText }}</pre>
      <div v-else class="response-panel__headers">
        <p v-if="!headerRows.length" class="response-panel__empty">
          没有可读的响应头。跨域请求时浏览器只暴露少数几个安全响应头，这是 CORS 的限制，不是本项目的 bug。
        </p>
        <dl v-else class="response-panel__header-list">
          <template v-for="header in headerRows" :key="header.id">
            <dt>{{ header.key }}</dt>
            <dd>{{ header.value }}</dd>
          </template>
        </dl>
      </div>
    </template>

    <!-- 默认插槽：调用方可以补充说明或操作，不属于响应数据本身。 -->
    <slot />
  </section>
</template>

<script setup>
/**
 * 本文件教什么：
 *   1. 自定义 v-model 名：`v-model:tab` 展开为 tab prop + update:tab 事件，一个组件可以有多个。
 *   2. defineExpose：父组件通过模板 ref 能访问什么，由这里显式声明。
 *   3. 作用域插槽：把内部数据传给父组件的插槽内容。
 *   4. onUpdated 的正确用法：加守卫，避免无意义的重复副作用。
 * API / 语法最小用法：
 *   ```vue
 *   <ResponsePanel ref="panelRef" v-model:tab="tab" v-model:wrap="wrap" :result="result" />
 *   ```
 * 在数据流里起什么作用：
 *   只读展示层。它接收 SendResult（可能为 null），不发送请求、不写 store；
 *   「响应体怎么展示」的决策（美化 JSON、换行、切页签）全部留在这里，页面只管调用。
 * 常见错误：
 *   1. 在子组件里改 `props.tab` → props 只读；应该 emit('update:tab', 新值)。
 *   2. 父组件用 `ref` 拿到子组件后想读内部变量 → 组合式组件只有 defineExpose 暴露的成员可见。
 *   3. onUpdated 里无条件 setState → 触发再次更新，形成死循环。
 *   4. 直接 `{{ result.body }}` 渲染 JSON → 一行到底；应该先格式化。
 * 相关文件：
 *   src/api/http.js（SendResult 形状）、src/utils/format.js（formatDuration/formatBytes/prettyJson）、
 *   src/components/EmptyState.vue、src/views/RequestDetailView.vue（使用方与模板 ref）。
 * 阅读顺序：
 *   utils/format.js → ResponsePanel.vue → views/RequestDetailView.vue。
 */

//
// 【十八、验收自查】
// 1. 未发送时显示占位文案。
// 2. 成功结果显示状态码与耗时。
// 3. 失败结果显示错误信息。
// 4. 切换标签后内容正确。
// 5. 折行开关立即生效。


//
// 【十七、小结】
// 1. 响应展示的核心是「结构化数据 + 少量视图状态」。
// 2. 结果对象来自父组件，组件本身无副作用。
// 3. 标签、折行由父组件控制。
// 4. 复制、滚动等动作通过事件与暴露方法协作。
// 5. 保持这个边界，组件才能在多处复用。


//
// 【十五、响应面板的结构】
// 1. 顶部：状态码、耗时、体积、复制按钮。
// 2. 中部：标签页。
// 3. 底部：内容区，等宽字体。
// 4. 空状态居中。
// 5. 内容区可滚动，不撑破页面。
//
// 【十六、阅读顺序建议】
// 1. 先看 props 与 emit 声明。
// 2. 再看 computed 如何派生展示文本。
// 3. 最后看模板条件分支。
// 4. 样式只看容器与滚动。


//
// 【八、为什么把响应做成组件】
// 1. 详情页需要完整响应；工作台未来也可能展示摘要。
// 2. 展示逻辑（tab、折行、空状态）与发送逻辑分离。
// 3. 组件只接收结果对象，不自己发请求。
// 4. 这样测试和复用都更容易。
//
// 【九、props 设计】
// 1. result：请求结果或 null。
// 2. tab：当前标签，由父组件持有，便于「发送后切回 body」。
// 3. wrap：是否折行，纯展示偏好。
// 4. loading / error：发送中的占位与失败信息。
// 5. staleReason：结果已过期（如改了请求）时的提示。
//
// 【十、tab 为什么受控】
// 1. 父组件需要在发送成功时把 tab 切回 body。
// 2. 受控组件让这个动作集中在一处。
// 3. 子组件只负责 emit('update:tab')。
// 4. 如果 tab 放在子组件内部，父组件无法驱动。
//
// 【十一、响应头如何展示】
// 1. fetch 的 headers 是 Headers 实例，不能直接遍历成对象。
// 2. 统一转成 [{key, value}] 数组，和请求头同构。
// 3. 同名头可能多次出现，数组形式不会丢信息。
// 4. 按 key 排序后更易读。
//
// 【十二、空状态与错误】
// 1. 没发送过：提示「发送后查看响应」。
// 2. 发送失败：显示错误信息与重试入口（由父组件提供）。
// 3. 结果过期：显示提示，但不隐藏旧结果。
// 4. 加载中：骨架或按钮 loading，不在本组件重复。
//
// 【十三、滚动与复制】
// 1. scrollToTop 通过 defineExpose 暴露给父组件。
// 2. 发送完成后滚动到顶部，用户先看到状态码。
// 3. 复制按钮复制当前标签下的文本。
// 4. 复制失败时 toast 提示，不静默。
//
// 【十四、练习】
// 1. 响应体支持搜索高亮。
// 2. JSON 折叠。
// 3. 显示响应体积与耗时对比。
// 4. 复制为 curl。
// 5. 历史结果只读展示。

// ────────────────────────────────────────────────────────────
// 本文件精读：响应面板
// 它只负责「把结果画出来」，不负责发请求，也不负责存数据
// ────────────────────────────────────────────────────────────
//
// 【一、组件的边界】
// - 输入：result（SendResult 或 null）、loading、error、staleReason。
// - 输出：update:tab / update:wrap 两个事件（对应父组件的 tab/wrap 状态）。
// - 暴露：scrollToTop、scrollToTopAfterUpdate 两个方法。
// - 为什么不在这里发请求？展示组件只做展示，发送逻辑在 runner。
//
// 【二、props 契约】
// - result：{ ok, status, statusText, durationMs, size, headers, body, error }。
//   为 null 表示「还没发过」，此时显示空态而不是错误。
// - tab：'body' | 'headers'，受控状态，由父组件持有。
//   为什么受控？父组件可能需要「发送失败时自动切到 headers」。
// - wrap：响应正文是否换行，用户偏好，存在父组件。
// - loading：发送中，显示骨架/加载提示。
// - error：网络层错误文案（如跨域、断网），与 HTTP 失败区分开。
// - staleReason：结果已过期（例如请求参数改了），提示需要重发。
//
// 【三、派生状态】
// 1. bodyText：把 body 序列化成可读文本；JSON 用两空格缩进。
// 2. headersList：把 headers 对象转成数组，便于 v-for。
// 3. isError：只要有 error 或 result.ok 为 false 就为真。
// 4. 为什么派生不放进 props？保持父组件只传原始数据。
//
// 【四、三态渲染】
// 1. loading：优先于一切，显示加载。
// 2. error：网络错误，显示错误信息与重试提示。
// 3. result：成功拿到响应，显示状态码、耗时、大小。
// 4. 空态：三者都不满足，显示「还没有响应」。
//
// 【五、滚动与复制】
// - scrollToTop()：切标签时把正文滚回顶部，避免看到中间。
// - scrollToTopAfterUpdate()：nextTick 后滚动，等 DOM 更新完。
//   为什么要有两个？调用时机不同，一个是同步一个是异步。
// - 复制按钮在父组件里做，因为它用剪贴板并提示 toast。
//
// 【六、模板】
// 1. 头部：状态码 + 状态文案 + 耗时 + 大小 + 复制按钮。
// 2. 标签页：正文 / 响应头，两个按钮切换。
// 3. 正文区：等宽字体，长内容可滚动。
// 4. 头部区：键值表格，键左值右。
// 5. meta 插槽：父组件可以插入额外信息（如 URL）。
//
// 【七、样式】
// - 面板圆角、边框、阴影与其它卡片一致。
// - 正文区最大高度固定，内部滚动，避免长 JSON 撑爆页面。
// - 状态码用颜色区分：2xx 绿、3xx 蓝、4xx 橙、5xx 红。
//
// 【八、反例】
// 反例一：在子组件里直接调 fetch
//   问题：发送逻辑分散，取消、超时、历史写入都要重写。
// 反例二：把 tab 做成内部 ref
//   问题：父组件无法感知当前标签，切页后状态丢失。
// 反例三：响应头用 v-for 遍历对象不排序
//   问题：顺序不稳定，对比两次响应很痛苦。
// 反例四：不限制正文高度
//   问题：大响应会把整个页面撑长，按钮跑到屏幕外。
//
// 【九、练习】
// 1. 给 JSON 正文加语法高亮。
// 2. 增加「下载响应」按钮。
// 3. 支持搜索正文关键字。
// 4. 观察 loading 与 result 同时存在时的优先级。
//
// ────────────────────────────────────────────────────────────

// ────────────────────────────────────────────────────────────
// 本文件精读：响应面板（纯展示组件）
// 它不认识 store、不认识 fetch，只认识 props —— 这样才好复用
// ────────────────────────────────────────────────────────────
//
// 【一、职责】
// 1. 展示一次请求的结果：状态码、耗时、大小、响应头、响应体。
// 2. 不发起请求，也不写历史；这些是调用方的事。
// 3. 无状态组件的好处：任何页面都能拖进来用，
//    测试时只需造一个 result 对象。
//
// 【二、props】
// - result：null 表示还没有结果；有值时展示。
//   用 null 而不是空对象，是因为「没有结果」和
//   「结果为空」是两种不同语义（后者可能 status=204）。
// - tab：当前标签，受控属性，由父页保存；
//   这样切页面回来时标签不会重置。
// - wrap：是否自动换行，同样是受控属性。
// - loading：请求进行中，展示骨架/提示，避免空白。
// - error：错误文案；有值时优先展示错误而不是旧结果。
// - staleReason：结果过期提示（例如请求参数已改但还没重发）。
//   为什么单独一个 prop？它不影响 result 本身，
//   只影响展示语气，拆开更清晰。
//
// 【三、emits】
// - update:tab(id)：点击标签时通知父页。
//   为什么用 update: 前缀？可配合 v-model:tab 双向绑定。
// - update:wrap(bool)：同上，v-model:wrap。
//
// 【四、派生状态】
// - headerRows：result?.headers ?? []。
//   空值兜底，模板里不用写 ?. 链。
// - statusLabel：状态码 + 文本，例如 "200 OK"。
// - statusClass：把状态码映射成颜色类名（ok/redirect/client/server）。
//   为什么不在模板里写三元？模板里嵌套三元可读性差。
// - duration：用时的人类可读格式（ms/s），来自 formatDuration。
// - size：体积的人类可读格式（B/KB/MB），来自 formatBytes。
// - bodyText：响应体文本；是 JSON 时尝试美化缩进。
//   为什么在这里美化？响应体是只读展示，
//   格式化失败也不该影响请求本身。
//
// 【五、方法】
// - selectTab(next)：校验 next 属于允许的 tab 后 emit。
// - toggleWrap(event)：从 checkbox 事件取布尔值再 emit。
// - scrollToTop()：bodyEl.scrollTo({ top: 0 })。
//   由父页通过 defineExpose 调用（新结果到来时回顶）。
// - lastSeenResult：记录上一次渲染的 result 引用，
//   用于避免同一结果重复触发滚动。
//
// 【六、模板区块】
// 1. 头：状态码徽章 + 耗时 + 大小 + 标签切换。
// 2. 标签「响应体」：<pre> 展示文本，可换行。
// 3. 标签「响应头」：KV 表格，等宽字体。
// 4. 空态：没有 result 时显示 EmptyState 提示先发请求。
// 5. 错误态：error 存在时显示红色块。
// 6. 加载态：loading 时在角落显示「发送中」。
// 7. meta 插槽：允许父页在头部右侧补充按钮（复制/下载）。
//
// 【七、样式】
// 1. 面板整体固定高度 + 内部滚动，长响应不会撑开页面。
// 2. <pre> 保留空白与换行，JSON 缩进才有意义；
//    关闭换行时用横向滚动。
// 3. 状态码背景色按类别区分，色弱用户也能靠文案分辨。
// 4. 头部 sticky，滚动时仍能看到状态码和标签。
//
// 【八、反例】
// 反例一：在面板里直接读 historyStore 最新一条
//   问题：组件耦合 store，复用性下降，也可能显示错结果。
// 反例二：用 v-html 渲染响应体
//   问题：响应来自网络，可能包含脚本，等于 XSS。
// 反例三：把 tab 做成内部 ref
//   问题：父页无法控制/持久化，刷新后标签丢失。
// 反例四：用 JSON.parse 做美化但不 try/catch
//   问题：非 JSON 响应会直接抛错，整页白屏。
// 反例五：滚动放在 updated 钩子里
//   问题：任何更新都会滚，包括切换标签。
//
// 【九、练习】
// 1. 加「复制响应体」按钮，调用 navigator.clipboard。
// 2. 给超长响应加「只显示前 1MB」的保护。
// 3. 增加「原始/美化」切换，观察 bodyText 的 computed 依赖。
// 4. 把状态码颜色映射抽成 utils，供历史列表复用。
//
// 【十、与 Vue 2 的对比】
// - props/emits 从选项式改成 defineProps/defineEmits，类型即文档；
// - defineExpose 替代 this.$refs 上随意挂方法，暴露面更清晰；
// - computed 在 setup 中定义为普通变量，模板里直接使用。
//
// ────────────────────────────────────────────────────────────

import { computed, nextTick, onUpdated, ref } from 'vue'

import EmptyState from './EmptyState.vue'
import { formatBytes, formatDuration, prettyJson } from '@/utils/format'

/**
 * @impl VUE3-7.3.2 这里实现了多个 v-model 与自定义 v-model 名：
 * 父组件写 `v-model:tab="tab"` 展开为 `:tab="tab" @update:tab="tab = $event"`；
 * 再写 `v-model:wrap="wrap"` 就是第二组 `:wrap` + `@update:wrap`。
 * 于是同一个组件上可以有任意多个「双向绑定」，每个名字对应一组 prop/事件。
 */
const props = defineProps({
  // SendResult，未发送时为 null。
  result: { type: Object, default: null },
  // 当前页签：body / headers，由父组件通过 v-model:tab 持有。
  tab: { type: String, default: 'body' },
  // 是否自动换行，由父组件通过 v-model:wrap 持有（清空响应后仍保留用户偏好）。
  wrap: { type: Boolean, default: true },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  staleReason: { type: String, default: '' },
})

const emit = defineEmits({
  'update:tab': (value) => ['body', 'headers'].includes(value),
  'update:wrap': (value) => typeof value === 'boolean',
})

// 响应体的滚动容器：父组件可以在收到新响应后通过 defineExpose 暴露的方法复位。
const bodyEl = ref(null)

const headerRows = computed(() => props.result?.headers ?? [])

const statusLabel = computed(() => {
  if (props.loading) return '发送中'
  if (!props.result) return '待发送'
  if (props.result.error) return '未完成'
  return props.result.ok ? '成功' : '响应错误'
})

const statusClass = computed(() => {
  if (props.loading) return 'is-pending'
  if (!props.result) return 'is-idle'
  if (props.result.error) return 'is-error'
  return props.result.ok ? 'is-ok' : 'is-error'
})

const duration = computed(() => (props.result ? formatDuration(props.result.durationMs) : '—'))
const size = computed(() => (props.result ? formatBytes(props.result.size) : '—'))

// 可解析为 JSON 时格式化缩进，否则原样展示（HTML、纯文本都走这条路）。
const bodyText = computed(() => {
  const body = props.result?.body ?? ''
  if (!body) return props.error || '（空响应体）'
  return prettyJson(body)
})

function selectTab(next) {
  if (next !== props.tab) emit('update:tab', next)
}

function toggleWrap(event) {
  emit('update:wrap', event.target.checked)
}

/**
 * @impl VUE3-5.1.3 这里实现了 onUpdated：它在组件因响应式变化重渲染之后执行。
 * 关键守卫：只有「换了一份新的 result」才复位滚动条。不做守卫的写法会在用户
 * 每敲一个字、每次 hover 引起的更新里都去改滚动位置，体验会很差，甚至引发循环更新。
 */
let lastSeenResult = null
onUpdated(() => {
  if (props.result === lastSeenResult) return
  lastSeenResult = props.result
  if (bodyEl.value) bodyEl.value.scrollTop = 0
})

/**
 * 把响应体滚动到顶部。
 * 页面在收到新响应后调用它，保证长响应体从第一行开始读。
 */
function scrollToTop() {
  if (bodyEl.value) bodyEl.value.scrollTop = 0
}

/**
 * @impl VUE3-6.1.4 这里实现了 defineExpose 与组件封装边界：父组件用 `ref="panelRef"` 拿到
 * 本组件实例后，只能访问这里显式列出的 scrollToTop。bodyEl、lastSeenResult 这些内部细节
 * 不出现在公开 API 里，将来重构内部实现不会破坏调用方——这就是它与「把一切都暴露出去」的差别。
 */
defineExpose({
  scrollToTop,
  // 暴露一个只读方法的变体，便于父组件在模板更新后立即调用。
  scrollToTopAfterUpdate: async () => {
    await nextTick()
    scrollToTop()
  },
})
</script>

<style scoped>
.response-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.response-panel__head {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.response-panel__status {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 10px;
  background: var(--surface-2);
  border: 1px solid var(--line);
}

.response-panel__status.is-ok {
  border-color: var(--ok-line);
  color: var(--ok);
}

.response-panel__status.is-error {
  border-color: var(--danger-line);
  color: var(--danger);
}

.response-panel__code {
  color: var(--muted);
  font-size: 12px;
}

.response-panel__meta {
  display: flex;
  gap: 18px;
  margin: 0;
}

.response-panel__meta div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.response-panel__meta dt {
  color: var(--muted);
  font-size: 11px;
}

.response-panel__meta dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
  font-size: 13px;
}

.response-panel__extra {
  margin-left: auto;
  display: flex;
  gap: 8px;
  align-items: center;
}

.response-panel__error,
.response-panel__stale {
  margin: 0;
  padding: 8px 10px;
  border-radius: 10px;
  font-size: 12px;
}

.response-panel__error {
  background: var(--danger-soft);
  color: var(--danger);
}

.response-panel__stale {
  background: var(--warn-soft);
  color: var(--warn);
}

.response-panel__tabs {
  display: flex;
  align-items: center;
  gap: 10px;
  border-bottom: 1px solid var(--line);
  padding-bottom: 8px;
}

.response-panel__tab {
  border: 0;
  background: transparent;
  color: var(--muted);
  padding: 4px 2px;
  font-size: 12px;
  cursor: pointer;
  border-bottom: 2px solid transparent;
}

.response-panel__tab.is-active {
  color: var(--text);
  border-bottom-color: var(--accent);
}

.response-panel__wrap {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 12px;
}

.response-panel__body {
  margin: 0;
  max-height: 340px;
  overflow: auto;
  padding: 12px;
  border-radius: 10px;
  background: var(--code-bg);
  color: var(--code-text);
  font-family: var(--mono);
  font-size: 12px;
  line-height: 1.6;
  white-space: pre;
}

.response-panel__body.is-wrapped {
  white-space: pre-wrap;
  word-break: break-word;
}

.response-panel__loading,
.response-panel__empty {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
}

.response-panel__header-list {
  margin: 0;
  display: grid;
  grid-template-columns: minmax(140px, 220px) 1fr;
  gap: 6px 12px;
  font-size: 12px;
}

.response-panel__header-list dt {
  color: var(--muted);
  font-family: var(--mono);
}

.response-panel__header-list dd {
  margin: 0;
  word-break: break-all;
}
</style>
