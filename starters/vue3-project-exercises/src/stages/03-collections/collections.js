/**
 * 阶段 03-collections · 集合与请求列表
 *
 * 本文件职责：集合 Store：集合与请求的增删改查，删除集合时清理历史。
 * 本阶段目标：用 Pinia 管理集合，完成列表、搜索、创建、删除与集合详情。
 * 关键知识点：Setup Store、getters、actions、storeToRefs、路由参数、作用域插槽
 * 阅读顺序：collections.js → CollectionsView.vue → CollectionDetailView.vue → RequestList.vue
 *
 * 练习版：本文件是“数据层骨架”。种子数据、state、getters、8 个 action 的签名与契约都已给出，
 * 函数体留成 TODO；你要按注释补全增删改查，再用页面把接口接对。
 * 卡住 20 分钟再对照参考版。
 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 *
 */

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { uid } from '../02-workbench/format.js'
import { useHistoryStore } from '../05-history/history.js'

function seedCollections() {
  return [
    {
      id: 'col-jsonplaceholder',
      name: 'JSONPlaceholder',
      description: '公开测试接口，适合练习 CRUD 和状态码。',
      requests: [
        {
          id: 'req-posts',
          name: '文章列表',
          method: 'GET',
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
 * TODO 总览（8 个）：
 *   byId、requestById、addCollection、addRequest、updateRequest、removeRequest、
 *   removeCollection、reset。
 * 每个函数上方都写了“输入 / 输出 / 分支”，照着契约补函数体即可，不要改签名和 state 形状。
 */
export const useCollectionsStore = defineStore('collections', () => {
  // state：集合数组，初始有 JSONPlaceholder 种子集合；刷新后的持久化由阶段 08 的插件负责。
  const collections = ref(seedCollections())

  // getters：全部由 collections 派生。派生值不要另存一份，否则增删后容易不同步。
  const count = computed(() => collections.value.length)
  const requestCount = computed(() =>
    collections.value.reduce((total, collection) => total + collection.requests.length, 0),
  )

  /**
   * 按 id 找集合（只读查询，页面和下方 action 都会复用）。
   * @param {string} id 集合 id，例如 'col-jsonplaceholder'
   * @returns {object|undefined} 找到返回集合对象；找不到返回 undefined
   *
   * TODO：用 collections.value.find 比较 collection.id。
   * 注意返回 undefined 而不是 null，调用方用可选链 `?.` 处理。
   */
  function byId(id) {
    // TODO：返回匹配的集合对象或 undefined
  }

  /**
   * 在某个集合里按 id 找请求。
   * @param {string} collectionId
   * @param {string} requestId
   * @returns {object|undefined} 找到返回请求对象；集合或请求不存在都返回 undefined
   *
   * TODO：先复用 byId(collectionId)，再在它的 requests 里 find。
   * 不要在找不到集合时抛错，页面初始化阶段会合法地传入尚不存在的路由参数。
   */
  function requestById(collectionId, requestId) {
    // TODO：返回匹配的请求对象或 undefined
  }

  /**
   * 新建集合，追加到列表末尾。
   * @param {string} name 集合名；去除首尾空格后为空则用 '未命名集合'
   * @param {string} [description=''] 描述，去除首尾空格
   * @returns {object} 新建的集合对象（包含 id/name/description/requests）
   *
   * TODO：
   *   1. id 用 uid('col') 生成，requests 初始化为空数组；
   *   2. name 用 String(name || '').trim()，空字符串回退 '未命名集合'；
   *   3. push 进 collections.value，并把新对象 return 出去（页面可能拿 id 跳详情）。
   */
  function addCollection(name, description = '') {
    // TODO：创建集合并返回它
  }

  /**
   * 在集合里新建请求。
   * @param {string} collectionId 目标集合 id
   * @param {object} payload 请求草稿，字段：name/method/url/params/headers/body
   * @returns {object|null} 新请求对象；集合不存在时返回 null
   *
   * TODO：
   *   1. 先用 byId 找集合，找不到直接 return null；
   *   2. id 用 uid('req')，name 去空格后为空回退 '未命名请求'，method 缺省 'GET'；
   *   3. params/headers 必须是“深一层复制”的新数组和新行对象，不能直接复用 payload 里的数组，
   *      否则页面草稿和 store 会共享同一份数据；
   *   4. push 到 collection.requests 并 return 新请求。
   */
  function addRequest(collectionId, payload) {
    // TODO：创建请求并返回；集合不存在返回 null
  }

  /**
   * 局部更新请求（保存详情页时使用）。
   * @param {string} collectionId
   * @param {string} requestId
   * @param {object} patch 只包含要改的字段
   * @returns {object|null} 更新后的请求对象；集合或请求不存在返回 null
   *
   * TODO：找到请求后用 Object.assign(request, patch) 合并，再 return request。
   * 不要整体替换对象，否则 RequestList 里已经拿到的引用会失效。
   */
  function updateRequest(collectionId, requestId, patch) {
    // TODO：合并 patch 并返回请求；找不到返回 null
  }

  /**
   * 删除集合里的单个请求。
   * @param {string} collectionId
   * @param {string} requestId
   * @returns {void}
   *
   * TODO：集合不存在直接 return；存在则用 filter 重建 collection.requests。
   * 不要用 splice 的下标查找，先按 id 过滤更不容易误删。
   */
  function removeRequest(collectionId, requestId) {
    // TODO：从集合的 requests 中移除指定请求
  }

  /**
   * 删除整个集合，并清掉这个集合的历史记录。
   * @param {string} collectionId
   * @returns {void}
   *
   * TODO：
   *   1. 用 filter 重建 collections.value（删除不存在的 id 应当静默通过）；
   *   2. 调用 useHistoryStore().removeForCollection(collectionId) 做跨 store 清理。
   * 第 2 步是本阶段唯一跨 store 的副作用，别漏。
   */
  function removeCollection(collectionId) {
    // TODO：删除集合，并清理该集合的历史
  }

  /**
   * 恢复种子集合（设置页“重置本地数据”会调用）。
   * @returns {void}
   *
   * TODO：把 collections.value 重新赋值为 seedCollections() 的返回值。
   * 每次都调用函数生成新对象，不要复用同一个种子数组，否则重置后仍共享引用。
   */
  function reset() {
    // TODO：恢复种子集合
  }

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

/*
 * 练习指导 · 阶段 03（本文件是骨架，你要补 8 个 action）
 *
 * 本文件练什么：state / getters / actions 的边界，以及跨 store 的删除清理。
 *   state：collections（ref，数组），初始有一条 JSONPlaceholder 种子集合。
 *   getters：count、requestCount（已给出，体会“派生值不另存”）。
 *   actions 契约（函数体待补，返回值类型必须一致）：
 *     byId(collectionId) → collection | undefined（只读查询）
 *     requestById(collectionId, requestId) → request | undefined
 *     addCollection(name, description) → 新集合对象（name 为空时用“未命名集合”）
 *     addRequest(collectionId, payload) → 新请求对象 | null（集合不存在返回 null）
 *     updateRequest(collectionId, requestId, patch) → 更新后的请求 | null
 *     removeRequest(collectionId, requestId) → void
 *     removeCollection(collectionId) → void，并调用 history store 清掉该集合历史
 *     reset() → void，恢复种子集合
 *
 * 页面层怎么配合：
 *   const store = useCollectionsStore()
 *   const { collections, count } = storeToRefs(store)   // state/getter 用 storeToRefs
 *   store.addCollection(...)                            // action 直接从 store 调
 *
 * 验收：
 *   - 新建集合后列表立刻多一项，刷新仍在（需阶段 08 插件）；
 *   - addRequest 返回的 id 能直接用于路由 params；
 *   - 删除集合后，/history 中该 collectionId 的记录一起消失；
 *   - 删除不存在的集合不报错（filter 语义）；
 *   - addRequest 后修改页面草稿的 params，不会反向改到 store 里的请求。
 *
 * 常见错误：
 *   - 页面里直接 collections.value.push(...)，绕过 action，历史清理等副作用丢失；
 *   - 把 actions 解构进 storeToRefs（它只处理 state/getter）；
 *   - addRequest 不复制 params/headers，页面草稿和 store 共享同一数组；
 *   - byId 返回下标而不是集合对象，调用方再 .requests 就报错；
 *   - 在 getter 里写 state。
 *
 * 参考版：starters/vue3-project/src/stages/03-collections/collections.js
 * 先按契约补完 8 个函数体，再用本阶段两个页面联调。
 */
