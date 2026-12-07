<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 本文件在教什么
 * 请求工作台把“请求草稿、环境变量、发送、响应、历史”串成一条完整链路。
 * 它是整个项目最核心的页面，也是后面集合、详情、历史页面的入口。
 *
 * 先看什么
 * 先看下面的数据从哪来，再看模板怎么用；最后看 submit 和 saveRequest。
 * 本阶段文件阅读顺序：HomeView.vue → useRequestRunner.js → ResponsePanel.vue，
 * 然后再看 AppInput.vue 和 KeyValueEditor.vue。
 *
 * 本文件覆盖的知识点
 * - ref / reactive：单个值和一组字段分别怎么存。
 * - toRefs：把 reactive 对象拆成多个 ref，仍保持连接。
 * - computed：由其他状态推导出“实际请求 URL”。
 * - watchEffect / watch：自动依赖和显式依赖的区别。
 * - 生命周期：onMounted 里做首次聚焦和恢复。
 * - 模板 ref / defineExpose：拿到子组件实例并调用 focus。
 * - v-model / $attrs：自定义输入组件如何双向绑定。
 * - props / emits：KeyValueEditor 和 ResponsePanel 如何和父组件通信。
 * - 具名插槽：ResponsePanel 如何把响应区域交给 AppPanel 排版。
 * - Pinia：集合、环境、历史、设置四个 store 在这里协作。
 * - Vue Router：query 参数 replay 如何恢复历史请求。
 *
 * 本页的数据流（读代码时按这条线走）
 *   草稿 draft（reactive）= 用户正在编辑的那一份，才是“真相来源”
 *     → resolvedUrl（computed）：draft.url 用当前环境变量替换占位符，再拼上 draft.params
 *     → submit() 调 send()：真正发出去的是 resolvedUrl，不是 draft.url
 *     → 成功后 historyStore.record() 存一份草稿快照 + 状态码/耗时
 *     → 点历史页的“重放”会跳回这里并带上 ?replay=<id>
 *     → watch(route.query.replay) → loadReplay() 把快照写回 draft，并 router.replace 去掉参数
 *   另一条线：saveRequest() 把 draft 交给 collectionsStore.addRequest()，
 *     成功后用 router.push({ name: 'request-detail', params: { collectionId, requestId } }) 跳详情页。
 *
 * 本文件刻意保留的两个“设计决定”（不是遗漏）
 *   1. 发出去的是 resolvedUrl，但历史里记录的 url 是 draft.url（带 {{baseUrl}}）。
 *      这样重放时会按“当时的环境”重新解析；如果记成完整 URL，换环境后重放就失去意义了。
 *   2. 历史里的 request 用 JSON.parse(JSON.stringify(draft)) 拍快照，而不是存 draft 本身。
 *      reactive 是 Proxy，直接塞进 Pinia 再写 localStorage 会拿到代理/循环引用问题；
 *      快照还能保证“以后改草稿不会改到历史”。
 *
 * 常见错误
 *   1. 解构 store：`const { activeId } = environmentStore` 会丢掉响应性，必须用 storeToRefs。
 *      反过来，computed 里通过 store 实例读 getter（`environmentStore.activeEnvironment`）是响应式的，两种写法都对。
 *   2. 把 `route.query.replay` 写成 `route.query.replay.value`：route 是响应式对象，不是 ref。
 *   3. 用 watch 来算 resolvedUrl：这是“派生值”，应该用 computed；用 watch 要自己维护另一份状态，容易不同步。
 *   4. 忘记 watchEffect 的自动停止：它随组件卸载自动停止，不需要手动清；但改了 document.title 后，
 *      如果页面还挂着就不会恢复——本项目里路由 afterEach 会统一改标题，两处是协同关系，不是重复。
 *   5. 在 onMounted 之外读 urlInput.value：挂载前模板 ref 是 null，要写 ?. 或判空。
 *
 * 对应 zx 笔记
 * - [Vue 3 的 ref 是什么](https://cordis.234.wiki/notes/9b581499-812c-413f-84e2-635201f7f6b1)
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 ref 与 reactive 对比](https://cordis.234.wiki/notes/db6a35d7-0c01-443e-ad68-97c82e3d2a40)
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 * - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 * - [Vue 3 的 watchEffect 是什么](https://cordis.234.wiki/notes/7ae8aace-3f74-4e00-a06b-932ad694204d)
 * - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 * - [Vue 3 的 ref 如何获取 DOM 与组件实例](https://cordis.234.wiki/notes/ac92f87e-ef37-4a94-a8e5-fa564970bec6)
 * - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 * - [Vue 3 的 slots 是什么](https://cordis.234.wiki/notes/b5297117-c826-4d75-87b0-548932c6d14b)
 *
 * 学习建议
 * 第一遍先运行，顺着请求发一次；第二遍盖住下面每个“为什么”注释，自己讲一遍；
 * 第三遍只保留模板，尝试把脚本重新写出来。
 */

/*
 * 知识卡片（会重复出现）
 *
 * ref：把值包成带 .value 的响应式对象；模板自动解包，JavaScript 里要写 .value。
 * reactive：适合一组会一起变化的字段；直接解构会失去响应，要解构就先用 toRefs。
 * computed：只读 ref，依赖变化才重新计算；不要在 getter 里改别的状态。
 * watch：某个值变化后做一件明确的事；watchEffect：自动收集依赖，依赖变了就重新跑。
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

// route 是当前路由的只读视图；router 用来编程式跳转。
// 这两个都是 Vue Router 提供的组合式 API，不是全局变量。
const route = useRoute()
const router = useRouter()

// useToast 是本项目的自定义 hook：把“弹出一条提示”的逻辑从页面里拿出去。
// 页面只调用 toast.show()，不需要知道 mitt 和定时器怎么工作。
const toast = useToast()

// 四个 Pinia store 各自负责一块状态：
// settings：超时时间等设置；
// collections：集合和保存的请求；
// environments：环境变量；
// history：已经发送过的请求。
const settings = useSettingsStore()
const collectionsStore = useCollectionsStore()
const environmentStore = useEnvironmentsStore()
const historyStore = useHistoryStore()

// storeToRefs 只把 state 和 getter 转成 ref，同时保持响应性。
// 注意：它不会把 action 转成 ref；action 仍然直接从 store 上取。
// 这样模板里的 collections、environments、activeId 才能直接响应变化。
const { collections } = storeToRefs(collectionsStore)
const { items: environments, activeId } = storeToRefs(environmentStore)

// activeEnvironment 是 store 的 getter；variables 是它派生出的普通对象。
// computed 会缓存：只有 activeEnvironment 改变时才重新取变量。
const activeEnvironment = computed(() => environmentStore.activeEnvironment)
const variables = computed(() => activeEnvironment.value?.variables || {})

// collectionId 是单个字符串，适合用 ref。
const collectionId = ref('')

// 模板 ref：模板里写 ref="urlInput"，这里就拿到 AppInput 组件实例。
// AppInput 通过 defineExpose 暴露了 focus()，所以挂载后能聚焦输入框。
const urlInput = ref(null)

// reactive 用来创建对象类型的响应式数据，返回的是 Proxy。
// 这里的 draft 是一组会一起变化的字段，所以用 reactive 比五个 ref 更自然。
// 如果只拆成五个 ref，模板和提交逻辑会到处写 .value。
const draft = reactive({
  method: 'GET',
  url: '{{baseUrl}}/posts/1',
  params: [],
  headers: [{ key: 'Accept', value: 'application/json' }],
  body: '',
})

// toRefs 把 reactive 对象的每个属性转成 ref，但仍然指向原对象。
// 所以下面解构出来的 method/url/body 既能直接 v-model，
// 又不会像 `const { method } = draft` 那样丢掉响应性。
// 这是 toRefs 和普通解构最关键的差别。
const { method, url, body } = toRefs(draft)

// 实际请求 URL 由三部分组成：URL 草稿 + 当前环境变量 + Query 参数。
// 这是典型的“由已有状态推导新值”，适合 computed，不适合 watch。
const resolvedUrl = computed(() => appendQuery(interpolate(url.value, variables.value), draft.params))

// useRequestRunner 也是一个自定义 hook：封装 fetch、AbortController、超时和计时。
// 页面只拿 loading/response/error/elapsed/send/stop，不直接管理这些细节。
// 这样同一个请求逻辑可以复用到详情页和历史重放。
const { loading, response, error, elapsed, send, stop } = useRequestRunner()

// watchEffect 会自动收集回调里用到的响应式依赖；第一次立即执行。
// 这里用到的 method、url 改变时，标题就会跟着变。
// 如果只需要“依赖变化后执行动作”，watchEffect 比手写 watch 更省事。
// 为什么不需要清理：watchEffect 创建的副作用绑定在当前组件实例上，组件卸载时 Vue 会自动停止它；
// 只有副作用是“外部订阅”（setInterval、emitter.on、addEventListener）时才需要手动清。
// 这里改的 document.title 会和 09-router/index.js 的 afterEach 协同：进入页面时 afterEach 先按 meta 定标题，
// 之后用户改方法或 URL，本 watchEffect 再覆盖成“METHOD URL · API 调试台”。
watchEffect(() => {
  document.title = `${method.value} ${url.value || '新请求'} · API 调试台`
})

// 把一条历史记录重新填回草稿。
// 这不是“渲染函数”，而是一个普通函数，由 watch 或 onMounted 调用。
function loadReplay(id) {
  const entry = historyStore.entries.find((item) => item.id === id)
  if (!entry) return

  // 兼容两种历史结构：entry.request 是保存的请求；没有时用 entry 本身。
  const request = entry.request || entry
  method.value = request.method || 'GET'
  url.value = request.url || ''
  draft.params = (request.params || []).map((row) => ({ ...row }))
  draft.headers = (request.headers || []).map((row) => ({ ...row }))
  body.value = request.body || ''
  if (entry.collectionId) collectionId.value = entry.collectionId

  toast.show('已载入历史请求')
  // 用 replace 而不是 push，避免“返回”时又回到带 replay 参数的旧地址。
  router.replace({ name: 'home' })
}

// watch 适合“明确知道要监听谁，变化后做一件副作用明确的事”。
// 这里只监听 route.query.replay：只有历史重放的 id 改变时才恢复草稿。
// 和 watchEffect 的区别是：watch 不会自动收集依赖，必须显式写监听源。
watch(
  () => route.query.replay,
  (id) => {
    if (id) loadReplay(String(id))
  },
)

// onMounted 在组件挂载完成后执行一次。
// 这里做三件事：聚焦 URL、默认选中第一个集合、如果 URL 带 replay 就恢复。
// 注意：挂载前模板 ref 还是 null，所以 focus 必须放在这里，不能放在 setup 顶层。
onMounted(() => {
  // 模板 ref + 子组件 defineExpose：调用子组件暴露的 focus。
  urlInput.value?.focus()

  // 没有集合时 collections.value[0] 是 undefined，`?.id` 得到 undefined，再用 `|| ''` 兜底成空串。
  // 空串对应下拉框的“选择集合”占位项，saveRequest 会据此提示“先创建一个集合”。
  collectionId.value = collections.value[0]?.id || ''
  if (route.query.replay) loadReplay(String(route.query.replay))
})

// 发送请求：页面只负责校验和拼参数，网络细节交给 useRequestRunner。
async function submit() {
  if (!url.value.trim()) {
    toast.show('先填写请求 URL', 'warn')
    return
  }

  await send({
    method: method.value,
    url: resolvedUrl.value,
    headers: draft.headers,
    body: body.value,
    // settings.timeout 是 Pinia 里的设置，单位毫秒。
    timeout: settings.timeout,
  })

  // 只有成功拿到响应才记历史；取消或超时不会进入这里（此时 response 还是 null）。
  // 注意记录的 url 是 url.value（草稿里的 {{baseUrl}}），不是 resolvedUrl：
  // 这是有意的设计——重放时按“当前环境”重新解析，环境切了，历史请求也跟着切。
  if (response.value) {
    historyStore.record({
      method: method.value,
      url: url.value,
      status: response.value.status,
      elapsed: elapsed.value,
      collectionId: collectionId.value,
      // reactive 对象不能直接存进 localStorage；
      // 先转成普通 JSON 对象，避免 Proxy 和循环引用问题。
      request: JSON.parse(JSON.stringify(draft)),
    })
    toast.show('请求完成')
  }
}

// 保存请求：把当前草稿写进集合并跳到详情页。
// 这里是 Pinia action 的调用点：addRequest 会返回新请求对象，或者 null。
function saveRequest() {
  if (!collectionId.value) {
    toast.show('先创建一个集合', 'warn')
    router.push({ name: 'collections' })
    return
  }

  const created = collectionsStore.addRequest(collectionId.value, {
    name: `${method.value} ${url.value}`,
    method: method.value,
    url: url.value,
    params: draft.params,
    headers: draft.headers,
    body: body.value,
  })

  if (!created) return
  toast.show('请求已保存到集合')
  router.push({
    name: 'request-detail',
    params: { collectionId: collectionId.value, requestId: created.id },
  })
}
</script>

<template>
  <!--
    模板部分按“页头 → 工具条 → 左编辑区 / 右响应区 → 保存”阅读。
    每一块上面的注释都说明它在练哪个知识点，而不是只描述标签。
  -->

  <!-- 页头：纯展示。真正的数据都在 script 里。 -->
  <div class="page-head">
    <h1>请求工作台</h1>
    <p class="lead">把 URL、参数、请求头和 body 拼起来，发出去，再看响应。</p>
  </div>

  <!--
    工具条：v-model 直接绑定 storeToRefs 出来的 activeId。
    改变 select 会直接更新 Pinia 环境 store，这是“模板和 store 直连”的最短路径。
  -->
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

  <!-- 左右两栏：左边编辑请求，右边展示响应。 -->
  <div class="workspace">
    <section>
      <!--
        请求行：
        - v-model="method" 绑定 toRefs 出来的 ref；
        - ref="urlInput" 绑定模板 ref，挂载后调用 focus；
        - @keyup.enter 是事件监听，回车触发 submit；
        - :disabled 是动态属性，loading 时禁用按钮，点击逻辑变成 stop。
      -->
      <div class="request-line">
        <select v-model="method" class="select method" aria-label="请求方法">
          <option v-for="item in ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']" :key="item" :value="item">
            {{ item }}
          </option>
        </select>

        <!--
          AppInput 是自定义组件：
          外部 v-model 会展开成 :modelValue + @update:modelValue；
          ref 拿到组件实例；aria-label 通过 $attrs 透传到内部 input。
        -->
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

      <!--
        计算属性展示：resolvedUrl 会自动跟着 URL、环境变量、Query 参数变化。
        这里不需要 watch，也不需要手动更新文本。
      -->
      <p class="hint">
        实际请求：<code>{{ resolvedUrl || '—' }}</code>
      </p>

      <!--
        两个 KeyValueEditor 都通过 props 接收 rows，
        又通过 @update:rows 把子组件编辑后的完整数组回传。
        这是“父传子 props、子传父 emits”的标准双向数据流。
      -->
      <KeyValueEditor title="Query 参数" :rows="draft.params" @update:rows="draft.params = $event" />
      <KeyValueEditor title="请求头" :rows="draft.headers" @update:rows="draft.headers = $event" />

      <!--
        v-model 直接绑定 toRefs 出来的 body。
        textarea 是原生表单元素，v-model 会自动监听 input 事件。
      -->
      <label class="field">
        <span>Body</span>
        <textarea
          v-model="body"
          class="textarea"
          rows="5"
          placeholder="GET 不需要 body；POST/PUT 可以填 JSON"
        />
      </label>

      <!-- 保存区：v-model 选集合；点击后调用 Pinia action，再编程式导航。 -->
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

    <!--
      响应区：props 往子组件传 loading、error、response、elapsed。
      ResponsePanel 内部再用具名插槽和 AppPanel 组织排版；
      页面不需要知道它是怎么渲染 JSON 的。
    -->
    <ResponsePanel
      :loading="loading"
      :error="error"
      :response="response"
      :elapsed="elapsed"
    />
  </div>
</template>
