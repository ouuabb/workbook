<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 【本文件在教什么】
 * 1. 展示型组件怎么“只负责显示”：所有数据靠 props 进来，自己不发起请求、不持有响应。
 * 2. provide / inject 的兜底写法：`inject('appSettings', { compact: false })`，
 *    有祖先 provide 就用祖先的，没有就用自己的默认值——组件因此能脱离 App.vue 单独使用而不崩。
 * 3. 用 computed 做“派生显示值”，而不是在接收响应时手动 setBody / setStatus 同步两份数据。
 *
 * 【API 最小用法】
 *   const props = defineProps({ loading: Boolean, error: { type: String, default: '' }, response: { type: Object, default: null } })
 *   const appSettings = inject('appSettings', { compact: false })
 *   const body = computed(() => prettyBody(props.response?.body))
 *   <!-- 子组件里用 AppPanel 的具名插槽 -->
 *   <AppPanel><template #header>…</template><template #actions>…</template>正文</AppPanel>
 *
 * 【在本项目的数据流】
 *   useRequestRunner 返回的 loading / error / response / elapsed
 *     → HomeView 用解构出的 ref 直接传给本组件的同名 props（`<ResponsePanel :loading :error :response :elapsed />`）
 *     → 本组件只读 props，把它格式化成三块：状态行（状态码 + 耗时）、Content-Type 行、<pre> 响应体
 *   设置 store 的 compact（通过 App.vue provide）
 *     → inject 得到 appSettings → 传给 AppPanel 的 :class="{ compact }"
 *     → 紧凑模式下 .panel.compact 的样式生效（见 src/styles.css）
 *   页面本身完全不关心格式化细节；换一个页面（例如详情页做响应预览）也能直接复用本组件。
 *
 * 【常见错误】
 *   1. 在子组件里 `const { compact } = inject('appSettings')`：解构会丢掉响应性，切换紧凑模式不重渲染。
 *      这里直接保留对象 `appSettings.compact`，每次渲染都重新读，所以是响应式的。
 *   2. `props.response.body` 不加 `?.`：请求还没发出时 response 是 null，模板/计算属性会抛 TypeError。
 *   3. 模板里写 `response.headers['content-type']` 时大小写敏感：HTTP 头名不区分大小写，
 *      但这里已经通过 Object.fromEntries(headers.entries()) 统一成小写，所以能取到；自己写其它头时要注意。
 *   4. 把 <pre>{{ body }}</pre> 写成 <pre v-html="body">：会有 XSS 风险；Vue 的文本插值会自动转义。
 *   5. 在 props 上直接赋值（`props.response = null`）：props 只读，状态应由父组件或 composable 管理。
 *   6. 以为 `defineProps({ loading: Boolean })` 会强制传布尔：它是“类型标注”，传字符串不会报错，只会被当 truthy。
 *
 * 【阅读顺序】
 *   先看 AppPanel.vue（插槽骨架）→ 本文件（插槽 + props + inject 的真实用法）
 *   → HomeView.vue 的模板末尾（四个 :loading/:response 怎么绑的）→ 01-shell/App.vue 的 provide（设置从哪来）
 *   → styles.css 里搜 .compact 看样式怎么配合。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 slots 是什么](https://cordis.234.wiki/notes/b5297117-c826-4d75-87b0-548932c6d14b)
 *   - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 *   - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 *   - [Vue 3 的 props 如何实现父传子](https://cordis.234.wiki/notes/029e04bd-fca5-4a11-893c-39e9e2df8c3d)
 */

/*
 * 知识卡片（会重复出现）
 *
 * provide/inject 让祖先直接传依赖给后代，不需要逐层 props。
 * inject 的第二个参数是默认值，适合组件单独使用时兜底。
 * 具名插槽由子组件决定位置，父组件负责内容。
 */

import { computed, inject } from 'vue'
import AppPanel from './AppPanel.vue'
import { prettyBody, statusClass } from './format.js'

// 四个 prop 都对“还没请求过”做了兜底：error ''、response null、elapsed 0、loading false。
// Boolean 简写等于 { type: Boolean, default: false }，这是 Vue 的约定写法。
const props = defineProps({
  loading: Boolean,
  error: { type: String, default: '' },
  response: { type: Object, default: null },
  elapsed: { type: Number, default: 0 },
})

// 这里 inject 的是 App.vue provide 出来的设置 store。
// 组件不需要逐层接 props，就能读到全局的“紧凑模式”。
// 第二个参数 { compact: false } 是兜底：万一没有祖先 provide（比如单测里单独挂载本组件），也不会崩。
const appSettings = inject('appSettings', { compact: false })

/**
 * 这里只做“派生”：
 * - body 依赖 response.body，response 变了才重新格式化；
 * - status 依赖 response.status，模板里直接读 status。
 *
 * 不需要在 receive 响应时手动 setBody/setStatus。computed 会自己追踪依赖，
 * 既避免模板里堆复杂表达式，也避免把同一份数据复制成多个 ref 后忘记同步。
 */
// 注意 computed 的回调里“读到了什么”，就依赖什么：这里只读了 props.response?.body。
const body = computed(() => prettyBody(props.response?.body))
// status 可能是 0（没有响应），模板里 statusClass(0) 会返回空串，所以状态行不会乱上色。
const status = computed(() => props.response?.status)
</script>

<template>
  <!-- 把 appSettings.compact 映射成 .panel.compact 类，具体样式在 src/styles.css 的 .compact 规则里。 -->
  <AppPanel :class="{ compact: appSettings.compact }">
    <!-- 父组件（本文件）用 #header 往 AppPanel 的 <slot name="header" /> 里塞内容；这就是具名插槽。 -->
    <template #header>
      <h2>响应</h2>
    </template>
    <!-- #actions 只在有响应后显示状态码和耗时；没有响应时整个 span 不存在，不会留下空白。 -->
    <template #actions>
      <span v-if="response" class="response-status">
        <!-- statusClass 返回 status-ok / status-bad / 空串三种，配合样式做颜色区分。 -->
        <strong :class="statusClass(status)">{{ status }} {{ response.statusText }}</strong>
        <span>{{ elapsed }} ms</span>
      </span>
    </template>

    <!-- 三种互斥状态按优先级排列：请求中 > 出错 > 有响应 > 空。
         改顺序会改变显示结果，比如把 loading 放到 error 后面，请求中就不会提示“可以点停止”。 -->
    <p v-if="loading" class="hint">请求中……可以点“停止”取消。</p>
    <div v-else-if="error" class="error-box">{{ error }}</div>
    <template v-else-if="response">
      <div class="response-status">
        <span>Content-Type</span>
        <!-- 响应头已被 useRequestRunner 转成普通对象（键名小写），这里按小写取；取不到时显示“未返回”。 -->
        <code>{{ response.headers['content-type'] || '未返回' }}</code>
      </div>
      <!-- body 已经是美化过的字符串；空字符串（空响应体）时退回提示文案，避免 <pre> 里一片空白。 -->
      <pre class="code">{{ body || '（空响应体）' }}</pre>
    </template>
    <p v-else class="empty">还没有发送请求。</p>

    <!-- v-if 在带 #footer 的 template 上：没有响应时连页脚插槽都不传，AppPanel 的 $slots.footer 为假，页脚不渲染。 -->
    <template v-if="response" #footer>
      <details>
        <summary class="hint">查看响应头</summary>
        <pre class="code">{{ JSON.stringify(response.headers, null, 2) }}</pre>
      </details>
    </template>
  </AppPanel>
</template>
