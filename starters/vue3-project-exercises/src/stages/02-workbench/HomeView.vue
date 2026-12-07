<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 本文件职责：请求工作台：把草稿、环境变量、发送、响应和历史串成一条链。
 * 本阶段目标：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。
 * 关键知识点：ref / reactive、toRefs、computed、watch / watchEffect、生命周期、模板 ref、v-model / $attrs、props / emits、具名插槽
 * 阅读顺序：HomeView.vue → useRequestRunner.js → ResponsePanel.vue → AppInput.vue → KeyValueEditor.vue
 *
 * 练习版：页面结构、状态和函数签名已经给好，主流程留成 TODO；卡住 20 分钟再对照参考版。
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
 * ref：把值包成带 .value 的响应式对象；模板自动解包，JavaScript 里要写 .value。
 * reactive：适合一组会一起变化的字段；直接解构会失去响应，要解构就先用 toRefs。
 * computed：只读 ref，依赖变化才重新计算；不要在 getter 里改别的状态。
 * watch：某个值变化后做一件明确的事；watchEffect：自动收集依赖，依赖变了就重新跑。
 */

/*
 * ────────────────────────────────────────────────────────────
 * 练习指导 · 阶段 02（输入 / 输出 / 验收 / 常见错误）
 * ────────────────────────────────────────────────────────────
 * 本页练什么：把“填表 → 发请求 → 看响应 → 记历史 → 存集合”串成一条数据流。
 *
 * 本页输入（只读）：
 *   - route.query.replay：历史页传来的记录 id；
 *   - environmentStore.activeEnvironment.variables：URL 占位符的取值；
 *   - settings.timeout：请求超时时间（毫秒）。
 * 本页输出（副作用）：
 *   - useRequestRunner 的 loading / response / error / elapsed；
 *   - 成功响应后 historyStore.record(...) 新增一条历史；
 *   - 保存时 collectionsStore.addRequest(...) 返回新请求，再跳详情页。
 *
 * 你要补的 7 个位置（其余状态和模板已给好，不要重写整页）：
 *   1. resolvedUrl 的 computed getter：返回“替换 {{baseUrl}} 并拼接 params 后”的字符串；
 *   2. watchEffect：按 method / url 设置 document.title；
 *   3. loadReplay(id)：把历史记录填回草稿，并清掉 replay 参数；
 *   4. watch(() => route.query.replay)：有 id 时调用 loadReplay；
 *   5. onMounted：聚焦 URL、默认选中第一个集合、按 query 重放；
 *   6. submit()：async 函数，无返回值；调用 send(...)，成功后用 response.value 判断是否记录历史；
 *   7. saveRequest()：无返回值；collectionId 为空时提示并跳集合页，否则保存后跳详情。
 *
 * 验收（肉眼可验证）：
 *   - 默认 GET 能拿到 200，状态码、耗时、JSON 出现在右侧；
 *   - 发送中按钮变“停止”，点击后 error 显示“请求已取消，或超过设定时间。”；
 *   - 发送成功后 /history 多一条；点“重放”回到本页且草稿被填回；
 *   - 选择集合后“保存请求”，地址变成 /collections/:collectionId/requests/:requestId。
 *
 * 常见错误：
 *   - 直接 const { method } = draft：解构后失去响应，模板不更新（要用 toRefs）；
 *   - 监听 route.query.replay 却忘了 watch 的 immediate，首次进入不重放；
 *   - 把 draft.params 直接交给 KeyValueEditor 改（子组件不能改 props）；
 *   - 用 watch 算 resolvedUrl，导致重复请求 / 循环更新（派生值用 computed）。
 *
 * 参考版：starters/vue3-project/src/stages/02-workbench/HomeView.vue
 *   只看数据从哪来、submit 的分支；不要整页复制。
 * ────────────────────────────────────────────────────────────
 */

import { computed, onMounted, reactive, ref, toRefs, watch, watchEffect } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import AppInput from './AppInput.vue'
import KeyValueEditor from './KeyValueEditor.vue'
import ResponsePanel from './ResponsePanel.vue'
import { useRequestRunner } from './useRequestRunner.js'
import { useToast } from '../07-feedback/useToast.js'
import { useCollectionsStore } from '../03-collections/collections.js'
import { useEnvironmentsStore } from '../06-environments/environments.js'
import { useHistoryStore } from '../05-history/history.js'
import { useSettingsStore } from '../08-settings/settings.js'
import { appendQuery, interpolate } from './format.js'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const settings = useSettingsStore()
const collectionsStore = useCollectionsStore()
const environmentStore = useEnvironmentsStore()
const historyStore = useHistoryStore()

const { collections } = storeToRefs(collectionsStore)
const { items: environments, activeId } = storeToRefs(environmentStore)

const activeEnvironment = computed(() => environmentStore.activeEnvironment)
const variables = computed(() => activeEnvironment.value?.variables || {})

const collectionId = ref('')
const urlInput = ref(null)

const draft = reactive({
  method: 'GET',
  url: '{{baseUrl}}/posts/1',
  params: [],
  headers: [{ key: 'Accept', value: 'application/json' }],
  body: '',
})

const { method, url, body } = toRefs(draft)

// TODO 阶段 02：实际请求 URL = 环境变量替换 + Query 参数拼接。
// 输入：url.value、variables.value、draft.params；输出：string。
// 提示：format.js 里已有 interpolate(text, variables) 和 appendQuery(url, params)。
// 返回占位值只是让页面先能渲染；补完后这里应返回真正要 fetch 的地址。
const resolvedUrl = computed(() => {
  return url.value
})

const { loading, response, error, elapsed, send, stop } = useRequestRunner()

// TODO 阶段 02：watchEffect 里设置 document.title。
// 依赖：method.value、url.value；格式参考：“GET /posts/1 · API 调试台”。
// 注意：阶段 09 的 router.afterEach 也会按 meta.title 设标题；进入页面后本效应会覆盖成动态标题，两者都保留。
watchEffect(() => {
  // 在这里写 document.title = ...
})

// TODO 阶段 02：把历史记录（id）填回 draft。
// 输入：id（string）；输出：无返回值。
// 步骤：从 historyStore.entries 找到 entry → 用 entry.request（没有就用 entry 本身）
//       覆盖 method/url/params/headers/body → 有 collectionId 时同步选中集合 →
//       提示“已载入历史请求” → router.replace({ name: 'home' }) 清掉 replay 参数。
function loadReplay(id) {
  // 在这里实现
}

// 结构已给好：监听 query 变化后调用 loadReplay；是否有 id 由你判断。
watch(
  () => route.query.replay,
  (id) => {
    // TODO 阶段 02：if (id) loadReplay(String(id))
  },
)

// TODO 阶段 02：挂载后做三件事：聚焦 URL、默认选中第一个集合、按 query 重放。
onMounted(() => {
  // 1. urlInput.value?.focus()
  // 2. collectionId.value = collections.value[0]?.id || ''
  // 3. if (route.query.replay) loadReplay(String(route.query.replay))
})

// TODO 阶段 02：发送请求。
// 输入：无；输出：Promise<void>。
// 分支：url 为空 → toast 提示并 return；否则 await send({...})；
//       仅当 response.value 存在时写 historyStore.record(...)（取消/超时要被排除）。
async function submit() {
  // 在这里实现
}

// TODO 阶段 02：把草稿保存进集合。
// 输入：无；输出：无返回值。
// 分支：collectionId 为空 → 提示“先创建一个集合”并 router.push({ name: 'collections' })；
//       否则 addRequest(collectionId.value, { name, method, url, params, headers, body })，
//       用返回的 created.id 跳 request-detail；created 为 null 时直接 return。
function saveRequest() {
  // 在这里实现
}
</script>

<template>
  <!--
    模板已完整保留：工具条 → 左右两栏 → 保存区。
    你只需要让 script 里的 TODO 产生数据；不要改类名、结构或按钮顺序。
  -->
  <div class="page-head">
    <h1>请求工作台</h1>
    <p class="lead">把 URL、参数、请求头和 body 拼起来，发出去，再看响应。</p>
  </div>

  <div class="toolbar">
    <label>
      环境
      <select v-model="activeId" class="select">
        <option v-for="item in environments" :key="item.id" :value="item.id">
          {{ item.name }}
        </option>
      </select>
    </label>
    <RouterLink to="/environments">管理环境变量</RouterLink>
    <!-- v-pre 让 Vue 跳过这一段插值；否则 {{baseUrl}} 会被当成模板变量。 -->
    <span class="hint">支持 <code v-pre>{{baseUrl}}</code> 占位符</span>
  </div>

  <div class="workspace">
    <section>
      <div class="request-line">
        <select v-model="method" class="select method" aria-label="请求方法">
          <option v-for="item in ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']" :key="item" :value="item">
            {{ item }}
          </option>
        </select>

        <!-- ref="urlInput" 对应 script 里的模板 ref；AppInput 暴露了 focus()。 -->
        <AppInput
          ref="urlInput"
          v-model="url"
          placeholder="https://jsonplaceholder.typicode.com/posts/1"
          aria-label="请求 URL"
          @keyup.enter="submit"
        />

        <button class="btn" type="button" :disabled="loading" @click="loading ? stop() : submit()">
          {{ loading ? '停止' : '发送' }}
        </button>
      </div>

      <p class="hint">
        实际请求：<code>{{ resolvedUrl || '—' }}</code>
      </p>

      <KeyValueEditor title="Query 参数" :rows="draft.params" @update:rows="draft.params = $event" />
      <KeyValueEditor title="请求头" :rows="draft.headers" @update:rows="draft.headers = $event" />

      <label class="field">
        <span>Body</span>
        <textarea
          v-model="body"
          class="textarea"
          rows="5"
          placeholder="GET 不需要 body；POST/PUT 可以填 JSON"
        />
      </label>

      <div class="save-line">
        <label>
          保存到
          <select v-model="collectionId" class="select">
            <option value="">选择集合</option>
            <option v-for="collection in collections" :key="collection.id" :value="collection.id">
              {{ collection.name }}
            </option>
          </select>
        </label>
        <button class="btn secondary" type="button" @click="saveRequest">保存请求</button>
        <RouterLink to="/collections">新建集合</RouterLink>
      </div>
    </section>

    <ResponsePanel
      :loading="loading"
      :error="error"
      :response="response"
      :elapsed="elapsed"
    />
  </div>
</template>
