<script setup>
/**
 * 阶段 03-collections · 集合与请求列表
 *
 * 【本文件在教什么】
 * 1. 路由参数怎么进组件：09-router/index.js 给这条路由写了 `props: true`，
 *    于是 `/collections/:collectionId` 里的参数会变成组件的 `collectionId` prop——本文件不需要 useRoute。
 *    好处：组件不依赖“当前路由”，可以单独测试、也可以被别处复用。
 * 2. toRef(props, 'collectionId') 的意义：同一路由只换参数时，Vue 会复用组件实例、不会重新执行 setup，
 *    直接解构 props 会永远停在第一次的值；toRef 让后面的 computed 始终读到最新的 prop。
 * 3. computed 的“兜底链”：集合可能不存在（URL 手改、集合刚被删），所以要根据 undefined 渲染空态。
 *
 * 【API 最小用法】
 *   const props = defineProps({ collectionId: { type: String, required: true } })
 *   const id = toRef(props, 'collectionId')                          // 保持连接的“只读 ref”
 *   const collection = computed(() => store.byId(id.value))          // undefined 是合法结果
 *   const requests = computed(() => collection.value?.requests ?? []) // 可选链 + 空值合并
 *
 * 【在本项目的数据流】
 *   地址栏 /collections/col-jsonplaceholder
 *     → 路由器按 props: true 把 collectionId 传进来（同时 beforeEnter 已经检查过集合存在）
 *     → collection = store.byId(collectionId)（响应式：集合被改名/加请求都会刷新）
 *     → requests 传给 RequestList 渲染
 *   点击“新建请求” → addRequest()（store 里复制一份默认模板）→ 跳 request-detail 编辑
 *   点击“删除集合” → 二次确认 → store.removeCollection()（内部还会清历史）→ 跳回 /collections
 *
 * 【常见错误】
 *   1. `const { collectionId } = defineProps(...)`：后续路由参数变化不会被感知；
 *      在“从集合 A 直接跳到集合 B”时页面还显示 A 的数据。
 *   2. 在 setup 里 `const id = props.collectionId`：同上，拿到的是字符串快照。
 *   3. 模板里直接写 `collection.name` 而不做 v-if：集合不存在时渲染会抛错（读 undefined 的属性）。
 *   4. 以为 beforeEnter 能保证页面内永远有效：守卫只在“进入”时执行一次，
 *      如果集合在停留期间被删掉（另一个标签页、或本页删完没跳走），computed 会立刻变 undefined。
 *   5. 删除后不跳转：当前 URL 指向一个已不存在的集合，刷新会看到空态；这里先跳回列表。
 *   6. `requests.value?.requests` 忘了 `?? []`：v-for 收到 undefined 会报错。
 *
 * 【阅读顺序】
 *   CollectionsView.vue（列表怎么进来的）→ 本文件（参数 → 集合 → 请求列表）
 *   → RequestList.vue（列表和插槽）→ 09-router/index.js 里这条路由的 props / beforeEnter 配置。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 props 如何实现父传子](https://cordis.234.wiki/notes/029e04bd-fca5-4a11-893c-39e9e2df8c3d)
 *   - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 *   - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 */

/*
 * 知识卡片（会重复出现）
 *
 * 带参数的路由要能“只改参数不重建组件”，所以参数要从 props 的响应式连接里读。
 * toRef 适合只取一个属性；props 本身就是响应式的，取出来的 ref 会跟着更新。
 * 渲染前先想清楚“数据可能不存在”，空态是正常分支，不是异常。
 */

import { computed, toRef } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import RequestList from './RequestList.vue'
import { useCollectionsStore } from './collections.js'
import { useToast } from '../07-feedback/useToast.js'

// required: true 表示这条路由必须带 collectionId；忘了配 props: true 时这里会警告。
const props = defineProps({
  collectionId: { type: String, required: true },
})

const collectionsStore = useCollectionsStore()
const router = useRouter()
const toast = useToast()

// toRef 只把一个 prop 变成 ref，不需要把整个 props 都拆开。
// 注意：props 本身是只读的，toRef 出来的 ref 也是“只读视图”——改它不会改父组件，
// 这里只用来读，符合单向数据流。
const collectionId = toRef(props, 'collectionId')

// byId 找不到时返回 undefined，这是正常情况（集合被删/URL 手改），交给模板的 v-if 处理。
// 因为读的是 store 里的数组，集合被删除或改名，这个 computed 会自动重算。
const collection = computed(() => collectionsStore.byId(collectionId.value))

// `?? []`：collection 为 undefined 时给一个空数组，模板里的 requests.length 和 v-for 都不会出错。
const requests = computed(() => collection.value?.requests ?? [])

function addRequest() {
  // 新建请求时给一份能直接发送的默认模板：URL 用占位符，发送时再由当前环境解析。
  // 这样用户点进来就能点“发送”，不用先手写一个完整地址。
  const request = collectionsStore.addRequest(collectionId.value, {
    name: '新请求',
    method: 'GET',
    url: '{{baseUrl}}/posts/1',
    headers: [{ key: 'Accept', value: 'application/json' }],
    body: '',
  })
  // addRequest 集合不存在时返回 null；正常流程走不到，但判空能避免 null.id 抛错。
  if (!request) return
  toast.show('请求已创建')
  router.push({
    name: 'request-detail',
    params: { collectionId: collectionId.value, requestId: request.id },
  })
}

function removeCollection() {
  // 双重保护：按钮只在 collection 存在时渲染，但函数也可能被别处调用。
  if (!collection.value) return
  if (!window.confirm(`删除集合「${collection.value.name}」？`)) return
  // store 内部会顺手清掉这个集合的历史记录（跨 store 调用在 action 里完成）。
  collectionsStore.removeCollection(collectionId.value)
  toast.show('集合已删除')
  // 当前页面指向的集合已经没了，必须离开；否则会停在“集合不存在”的空态。
  router.push({ name: 'collections' })
}
</script>

<template>
  <!-- 整个页面以“集合存在”为前提；不存在时只显示一行空态，避免一堆 undefined 报错。 -->
  <div v-if="collection">
    <!-- 返回入口放在最上面：二级页面都应该让用户能一眼回到上一级。 -->
    <p class="hint"><RouterLink to="/collections">← 返回集合</RouterLink></p>
    <div class="page-head">
      <h1>{{ collection.name }}</h1>
      <!-- description 可能为空串，用 || 给一个占位文案，避免标题下面空一块。 -->
      <p class="lead">{{ collection.description || '没有说明。' }}</p>
    </div>

    <div class="detail-meta">
      {{ requests.length }} 个请求 · 集合 id：<code>{{ collection.id }}</code>
    </div>

    <div class="actions" style="margin-bottom: 16px">
      <button class="btn" type="button" @click="addRequest">新建请求</button>
      <!-- class="btn danger" 只是样式类，删除逻辑仍在 removeCollection 里。 -->
      <button class="btn danger" type="button" @click="removeCollection">删除集合</button>
    </div>

    <!--
      :collection-id 是 kebab-case，对应子组件的 collectionId prop（Vue 会自动做命名转换）。
      :requests 传的是 computed，模板里自动解包。
      这里没有写 #actions 的插槽参数用法（:`request`），因为当前只需要放一个固定链接；
      RequestList 仍然把 request 作为作用域参数暴露出去，供需要“按行操作”的页面使用。
    -->
    <RequestList :collection-id="collectionId" :requests="requests">
      <!-- 作用域插槽拿到 request，再决定右侧操作。 -->
      <template #actions>
        <RouterLink to="/">去工作台发送</RouterLink>
      </template>
    </RequestList>
  </div>
  <p v-else class="empty">集合不存在。</p>
</template>
