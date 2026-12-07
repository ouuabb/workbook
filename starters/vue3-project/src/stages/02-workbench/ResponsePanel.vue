<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 本文件职责：响应展示：状态、耗时、JSON 和 headers；从 provide 读取紧凑设置。
 * 本阶段目标：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。
 * 关键知识点：ref / reactive、toRefs、computed、watch / watchEffect、生命周期、模板 ref、v-model / $attrs、props / emits、具名插槽
 * 阅读顺序：HomeView.vue → useRequestRunner.js → ResponsePanel.vue → AppInput.vue → KeyValueEditor.vue
 *
 * 阅读提示：先看阶段 README，再顺着本文件的注释和数据流读；不要只看最后的模板。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 ref 是什么](https://cordis.234.wiki/notes/9b581499-812c-413f-84e2-635201f7f6b1)
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 ref 与 reactive 对比](https://cordis.234.wiki/notes/db6a35d7-0c01-443e-ad68-97c82e3d2a40)
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 * - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 * - [Vue 3 的 watchEffect 是什么](https://cordis.234.wiki/notes/7ae8aace-3f74-4e00-a06b-932ad694204d)
 * - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 * - [Vue 3 的 ref 如何获取 DOM 与组件实例](https://cordis.234.wiki/notes/ac92f87e-ef37-4a94-a8e5-fa564970bec6)
 * - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 * - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 * - [Vue 3 的 slots 是什么](https://cordis.234.wiki/notes/b5297117-c826-4d75-87b0-548932c6d14b)
 *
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

const props = defineProps({
  loading: Boolean,
  error: { type: String, default: '' },
  response: { type: Object, default: null },
  elapsed: { type: Number, default: 0 },
})

// 这里 inject 的是 App.vue provide 出来的设置 store。
// 组件不需要逐层接 props，就能读到全局的“紧凑模式”。
const appSettings = inject('appSettings', { compact: false })

/**
 * 这里只做“派生”：
 * - body 依赖 response.body，response 变了才重新格式化；
 * - status 依赖 response.status，模板里直接读 status。
 *
 * 不需要在 receive 响应时手动 setBody/setStatus。computed 会自己追踪依赖，
 * 既避免模板里堆复杂表达式，也避免把同一份数据复制成多个 ref 后忘记同步。
 */
const body = computed(() => prettyBody(props.response?.body))
const status = computed(() => props.response?.status)
</script>

<template>
  <AppPanel :class="{ compact: appSettings.compact }">
    <template #header>
      <h2>响应</h2>
    </template>
    <template #actions>
      <span v-if="response" class="response-status">
        <strong :class="statusClass(status)">{{ status }} {{ response.statusText }}</strong>
        <span>{{ elapsed }} ms</span>
      </span>
    </template>

    <p v-if="loading" class="hint">请求中……可以点“停止”取消。</p>
    <div v-else-if="error" class="error-box">{{ error }}</div>
    <template v-else-if="response">
      <div class="response-status">
        <span>Content-Type</span>
        <code>{{ response.headers['content-type'] || '未返回' }}</code>
      </div>
      <pre class="code">{{ body || '（空响应体）' }}</pre>
    </template>
    <p v-else class="empty">还没有发送请求。</p>

    <template v-if="response" #footer>
      <details>
        <summary class="hint">查看响应头</summary>
        <pre class="code">{{ JSON.stringify(response.headers, null, 2) }}</pre>
      </details>
    </template>
  </AppPanel>
</template>
