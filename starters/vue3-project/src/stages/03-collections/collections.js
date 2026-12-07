/**
 * 阶段 03-collections · 集合与请求列表
 *
 * 【本文件在教什么】
 * 1. Setup Store 的完整写法：`defineStore('collections', () => { ...; return {...} })`。
 *    用 ref 当 state、computed 当 getter、普通函数当 action，最后 return 出去的对象就是 store 的公开接口。
 *    对比：06-environments 用的是 Options Store（state / getters / actions 三个字段），两种都能实现同一件事。
 * 2. “带参数的查询”为什么不写成 getter：getter 是缓存的计算值，没法传参；
 *    `byId(id)` 这种按 id 找一条的函数写成普通方法，调用时才计算，更直观。
 * 3. 跨 store 调用：删除集合时顺手清掉这个集合的历史（`useHistoryStore().removeForCollection()`），
 *    把“业务上的连锁反应”放在 action 里，而不是让页面自己调两个 store。
 *
 * 【API 最小用法】
 *   // 组件里
 *   const store = useCollectionsStore()
 *   const { collections, count } = storeToRefs(store)   // state / getter 必须经由 storeToRefs，否则丢响应性
 *   store.addCollection('我的集合', '说明')              // action 直接从 store 上取，不用解构
 *   store.addRequest(collectionId, { name, method, url, params, headers, body })
 *   // 别的 store 里
 *   const history = useHistoryStore()                    // 在 action 内部调用，不要在模块顶层调用
 *
 * 【在本项目的数据流】
 *   HomeView.saveRequest() → addRequest() 返回新请求对象 → Router 跳到 request-detail
 *     → 详情页 RequestDetailView.save() 调 updateRequest() 写回
 *   CollectionsView.createCollection() → addCollection() → 跳到 collection-detail
 *   CollectionsView.removeCollection() / CollectionDetailView.removeCollection()
 *     → removeCollection() → 过滤掉集合 → 调 history.removeForCollection() 清历史
 *   SettingsDataView 的“重置” → reset() 把集合恢复成种子数据
 *   所有 state 都在 `collections` 这个 ref 里，08-settings/pinia.js 的插件按 store id（'collections'）
 *   把整个 state 写进 localStorage 的 vue3-api-console-v1 快照，刷新后由插件 $patch 回来。
 *
 * 【常见错误】
 *   1. 在模块顶层就 `const history = useHistoryStore()`：此时 pinia 还没安装，会报 “getActivePinia was called with no
 *      active Pinia”；正确做法是在 action 内部调用（本文件第 116 行就是这样）。
 *   2. `const { collections } = useCollectionsStore()` 直接解构：拿到的是快照，新增集合页面不更新；
 *      要用 storeToRefs。
 *   3. 忘记 addRequest 可能返回 null（集合 id 过期/手改了 URL）：调用方必须判空，
 *      否则 `created.id` 会抛 “Cannot read properties of null”。
 *   4. 把页面的 params 数组直接塞进 store：详情页再编辑草稿时，两边会共用同一批对象。
 *      这里用 `.map((row) => ({ ...row }))` 深拷贝一层，正是为了避免这种“隔空串数据”。
 *   5. 在 action 里用 `this`：Setup Store 没有 `this`，state 就是闭包里的 ref，直接写 `collections.value`。
 *   6. 以为 count 是“实时函数”：它是 computed（getter），只在 collections 变化时重算，
 *      读的时候不加括号：`store.count`。
 *   7. 用 `collection.requests = []` 清空数组也能生效（对象是响应式的），但更推荐用 action 表达意图，
 *      方便以后加日志、加校验。
 *
 * 【阅读顺序】
 *   collections.js（本文件：数据长什么样、怎么改）→ CollectionsView.vue（列表 + 搜索 + 创建）
 *   → CollectionDetailView.vue（路由参数 → 集合 → 请求列表）→ RequestList.vue（作用域插槽怎么把每一行交出去）
 *   想对比 Options Store：06-environments/environments.js。
 *
 * 【对应 zx 笔记】
 *   - [Pinia 官方文档：State / Getters / Actions](https://pinia.vuejs.org/core-concepts/)
 *   - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 *   - [Vue 3 的 ref 是什么](https://cordis.234.wiki/notes/9b581499-812c-413f-84e2-635201f7f6b1)
 */

/*
 * 知识卡片（会重复出现）
 *
 * Setup Store 用 ref、computed、function 组合出状态；返回对象就是 store 的公开接口。
 * getter 是 store 的 computed；依赖不变就复用结果，不要把它写成普通函数。
 * store 之间不要循环依赖；把共享逻辑放在调用方，或者拆成单独模块。
 */

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { uid } from '../02-workbench/format.js'
import { useHistoryStore } from '../05-history/history.js'

// 种子数据写成函数而不是常量：
// 每次 reset() 都调用一次，得到全新的数组/对象，避免和上一次的 state 共享引用。
// 如果写成 const SEED = [...]，reset 后旧数据和新数据会指向同一批对象，改一处等于改两处。
function seedCollections() {
  return [
    {
      // 固定 id：首次进入就能用，也方便 README 里直接引用 /collections/col-jsonplaceholder。
      id: 'col-jsonplaceholder',
      name: 'JSONPlaceholder',
      description: '公开测试接口，适合练习 CRUD 和状态码。',
      requests: [
        {
          id: 'req-posts',
          name: '文章列表',
          method: 'GET',
          // URL 里保留 {{baseUrl}} 占位符，发送前才用当前环境变量替换（见 format.js 的 interpolate）。
          url: '{{baseUrl}}/posts',
          params: [{ key: '_limit', value: '5' }],
          headers: [{ key: 'Accept', value: 'application/json' }],
          body: '',
        },
        {
          id: 'req-post-1',
          name: '文章 1',
          method: 'GET',
          url: '{{baseUrl}}/posts/1',
          params: [],
          headers: [{ key: 'Accept', value: 'application/json' }],
          body: '',
        },
      ],
    },
  ]
}

/**
 * Setup Store：集合和请求都是“列表 + 子列表”。
 * 页面通过 storeToRefs 保留响应性；动作负责一次改完整条链路。
 *
 * defineStore 的两个参数：
 * - 第一个是 store 的 id，'collections'。它是 devtools 里的名字，也是持久化插件的 key
 *   （localStorage 快照里的 collections 字段），改它会让旧数据读不出来。
 * - 第二个是 setup 函数：可以像组件 setup 一样用 ref/computed/函数，返回什么就暴露什么。
 */
export const useCollectionsStore = defineStore('collections', () => {
  // state：唯一的“真相来源”。注意数组里每个元素本身也是普通对象，Vue 会把它变成深层响应式。
  // ref 是 top-level state；Pinia 会自动把它挂到 store 上，所以外部读 store.collections 不需要 .value。
  const collections = ref(seedCollections())

  // getter：本质是 computed。依赖 collections 不变就不会重算，模板里可以放心多次读。
  const count = computed(() => collections.value.length)
  // reduce 把“每个集合里的请求数”累加起来；注意 reduce 要传初始值 0，
  // 否则空数组会抛 “Reduce of empty array with no initial value”。
  const requestCount = computed(() =>
    collections.value.reduce((total, collection) => total + collection.requests.length, 0),
  )

  // 普通方法：按 id 查一条集合。带参数的查询不适合做成 getter（getter 不接受参数也不会按参数缓存）。
  // 找不到返回 undefined，调用方要自己判空——本文件里 addRequest/updateRequest 都做了。
  function byId(id) {
    return collections.value.find((collection) => collection.id === id)
  }

  // 链路查找：先按 collectionId 找集合，再在它的 requests 里按 requestId 找。
  // `?.` 很关键：集合不存在时不会继续读 .requests，避免抛错。
  function requestById(collectionId, requestId) {
    return byId(collectionId)?.requests.find((request) => request.id === requestId)
  }

  // 新增集合：返回新建的对象，调用方拿它的 id 跳详情页。
  // name 的兜底链：String(name || '').trim() || '未命名集合'
  //   - String(...)：防止传进来 null/数字；
  //   - trim()：避免“全空格”通过校验；
  //   - || '未命名集合'：空名也允许创建（页面层会先拦一次），这里再兜一层。
  function addCollection(name, description = '') {
    const collection = {
      id: uid('col'),
      name: String(name || '').trim() || '未命名集合',
      description: String(description || '').trim(),
      requests: [],
    }
    // 直接 push：数组本身是响应式的，Vue 能追踪到“新增了一项”。
    collections.value.push(collection)
    return collection
  }

  // 新增请求：集合不存在时返回 null（不是抛错），让调用方自己决定怎么提示。
  // 这种“失败返回 null”的风格在页面里就变成 `if (!created) return`，比 try/catch 更轻。
  function addRequest(collectionId, payload) {
    const collection = byId(collectionId)
    if (!collection) return null
    const request = {
      id: uid('req'),
      name: String(payload.name || '').trim() || '未命名请求',
      method: payload.method || 'GET',
      url: payload.url || '',
      // 关键：逐行浅拷贝。页面的 params 是 KeyValueEditor 正在编辑的数组，
      // 不复制就会“页面改一行，集合里的请求跟着变”，保存就失去意义了。
      params: Array.isArray(payload.params) ? payload.params.map((row) => ({ ...row })) : [],
      headers: Array.isArray(payload.headers) ? payload.headers.map((row) => ({ ...row })) : [],
      body: payload.body || '',
    }
    collection.requests.push(request)
    return request
  }

  // 局部更新：只覆盖 patch 里给出的字段。
  // Object.assign 会直接改到响应式对象上，所以页面上正在显示的详情会立刻刷新——这正是期望行为。
  // 注意：patch 里的数组也是引用，调用方（详情页）负责先复制。
  function updateRequest(collectionId, requestId, patch) {
    const collection = byId(collectionId)
    const request = collection?.requests.find((item) => item.id === requestId)
    if (!request) return null
    Object.assign(request, patch)
    return request
  }

  // 删除单个请求：用 filter 生成新数组再赋值。
  // 为什么不用 splice？两者都能触发更新；filter 只写一行，而且“按条件保留”比“找下标”更不容易错。
  function removeRequest(collectionId, requestId) {
    const collection = byId(collectionId)
    if (!collection) return
    collection.requests = collection.requests.filter((request) => request.id !== requestId)
  }

  // 删除整个集合。
  // 1) 先过滤掉目标集合（同样用新数组替换）；
  // 2) 再调 history store 的 removeForCollection 清掉“指向这个集合”的历史记录。
  // 顺序无所谓，但这个跨 store 的清理必须放在 action 里：
  //   页面只需要调一次 removeCollection，不会哪天忘了清历史，留下孤儿记录。
  function removeCollection(collectionId) {
    collections.value = collections.value.filter((collection) => collection.id !== collectionId)
    // 跨 store 调用：删除集合时顺手清掉它的历史。
    useHistoryStore().removeForCollection(collectionId)
  }

  // 重置为种子数据。设置页“清空数据”会调用它，
  // 恢复默认不是把数组清空，而是回到刚打开项目时的样子。
  function reset() {
    collections.value = seedCollections()
  }

  // return 出去的东西才是 store 的公开 API。
  // state 和 getter 会被 Pinia 包装（store.collections / store.count 都不带 .value）；
  // 这里没 return 的变量，外部拿不到——这也是给 store 划边界的方式。
  return {
    collections,
    count,
    requestCount,
    byId,
    requestById,
    addCollection,
    addRequest,
    updateRequest,
    removeRequest,
    removeCollection,
    reset,
  }
})
