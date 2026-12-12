/**
 * 本文件教什么：
 *   1. Pinia 的 setup store 写法：用 `defineStore('id', () => {...})` 返回状态与 action。
 *   2. `reactive` 的深层代理：集合里嵌套的 `requests[].headers[]` 每一层都是代理，
 *      所以直接改内层字段，视图也会更新。
 *   3. 为什么更新数组要用 `splice` / `Object.assign` 而不是整体替换（响应式入口不能换）。
 * API / 语法最小用法：
 *   ```js
 *   export const useCollectionsStore = defineStore('collections', () => {
 *     const collections = reactive([])
 *     const total = computed(() => collections.length)
 *     function createCollection(patch) { collections.push({ id: uid('col'), ...patch }) }
 *     return { collections, total, createCollection }
 *   })
 *   ```
 * 在数据流里起什么作用：
 *   集合与请求的唯一数据源。CollectionsView 新建/删除集合，CollectionDetailView 增删请求，
 *   RequestDetailView 保存请求草稿，Dashboard 统计数量，全部读写这里。
 *   持久化插件监听 `$state`，把 `{ collections }` 写进 `vue3-console:collections`。
 * 常见错误：
 *   1. `let collections = reactive([])` 之后写 `collections = next` → 模板里拿的还是旧数组。
 *   2. 用 `collections = collections.filter(...)` 删除 → 同上，代理被换掉。
 *   3. 直接改传入的 patch 对象 → 外部引用与 store 数据共享，出现「没保存却变了」的怪现象；
 *      这里用 `pick` 只复制白名单字段。
 *   4. 忘记给新请求补 `headers/params` → KeyValueEditor 收到 undefined，模板报错。
 * 相关文件：
 *   src/data/seed.js（初始集合）、src/utils/id.js（id 生成）、src/stores/index.js（持久化）、
 *   src/views/CollectionsView.vue / CollectionDetailView.vue / RequestDetailView.vue（消费）。
 * 阅读顺序：
 *   stores/index.js → stores/settings.js → stores/collections.js → stores/environments.js
 *   → stores/history.js。
 */
import { computed, reactive } from 'vue'
import { defineStore } from 'pinia'

import { createKV, createRequest, createSeedCollections } from '@/data/seed'
import { uid } from '@/utils/id'

// 允许从外部 patch 进来的字段白名单：避免把 id / requests 之类结构字段覆盖掉。
const COLLECTION_PATCHABLE = ['name', 'description', 'baseUrl', 'color']
const REQUEST_PATCHABLE = ['name', 'method', 'url', 'headers', 'params', 'body', 'bodyType']

/**
 * 只挑白名单字段，其余忽略。
 * @param {object} patch
 * @param {string[]} keys
 * @returns {object}
 */
function pick(patch, keys) {
  const result = {}
  for (const key of keys) {
    if (patch && Object.prototype.hasOwnProperty.call(patch, key)) result[key] = patch[key]
  }
  return result
}

export const useCollectionsStore = defineStore('collections', () => {
  /**
   * @impl VUE3-2.2.3 这里实现了 reactive 的深层代理：collections 是 Proxy，
   * 读取 `collections[0].requests[0].headers[0].value` 时每一层都会被再次包成 Proxy，
   * 所以请求详情页直接改草稿副本、保存时改内层字段，列表页无需刷新就会更新。
   */
  const collections = reactive(createSeedCollections())

  /**
   * @impl VUE3-2.2.5 这里实现了「整体替换丢响应式」的规避：所有写操作都用 splice / push /
   * Object.assign 就地修改 collections 这个代理数组，从不写 `collections = next`。
   * 如果改成整体赋值，模板里引用旧代理的位置会永远停留在旧数组上。
   */

  // 派生值：数量统计给工作台与集合列表用，computed 会按依赖缓存。
  const totalRequests = computed(() =>
    collections.reduce((sum, collection) => sum + collection.requests.length, 0),
  )

  /**
   * 按 id 找集合。
   * 为什么用普通函数而不是 computed：参数化查询不能缓存，computed 只适合无参派生。
   * @param {string} collectionId
   * @returns {object|null}
   */
  function byId(collectionId) {
    return collections.find((item) => item.id === collectionId) ?? null
  }

  /**
   * 同时找集合与请求，详情页一次性拿到两份数据，避免两次遍历。
   * @param {string} collectionId
   * @param {string} requestId
   * @returns {{ collection: object|null, request: object|null }}
   */
  function findRequest(collectionId, requestId) {
    const collection = byId(collectionId)
    const request = collection?.requests.find((item) => item.id === requestId) ?? null
    return { collection, request }
  }

  /**
   * 新建集合。id 在 store 里生成，视图层不需要关心 id 规则。
   * @param {{ name: string, description?: string, baseUrl?: string, color?: string }} input
   * @returns {object} 新建的集合（供调用方跳转到详情页）
   */
  function createCollection(input = {}) {
    const next = {
      id: uid('col'),
      name: String(input.name ?? '').trim() || '未命名集合',
      description: String(input.description ?? '').trim(),
      baseUrl: String(input.baseUrl ?? '').trim(),
      color: input.color ?? 'indigo',
      requests: [],
    }
    collections.push(next)
    return next
  }

  /**
   * 更新集合基础信息（名称、描述、baseUrl、颜色）。
   * 用 Object.assign 直接写代理对象的属性，而不是替换整个对象，保持引用稳定。
   * @param {string} collectionId
   * @param {object} patch
   * @returns {object|null}
   */
  function updateCollection(collectionId, patch) {
    const collection = byId(collectionId)
    if (!collection) return null
    Object.assign(collection, pick(patch, COLLECTION_PATCHABLE))
    return collection
  }

  /**
   * 删除集合（连同其请求一起消失）。
   * 用 splice 就地删除，而不是 filter 生成新数组。
   * @param {string} collectionId
   * @returns {boolean} 是否真的删掉了
   */
  function removeCollection(collectionId) {
    const index = collections.findIndex((item) => item.id === collectionId)
    if (index < 0) return false
    collections.splice(index, 1)
    return true
  }

  /**
   * 在集合下新增请求。新请求默认带一行 Accept，便于观察响应头。
   * @param {string} collectionId
   * @param {object} patch
   * @returns {object|null} 新建的请求
   */
  function addRequest(collectionId, patch = {}) {
    const collection = byId(collectionId)
    if (!collection) return null
    const request = createRequest(patch)
    // 新请求默认有一行 Accept，但种子请求已经带了，避免重复。
    if (!request.headers.length) request.headers.push(createKV('Accept', 'application/json'))
    collection.requests.push(request)
    return request
  }

  /**
   * 保存请求草稿。
   * 注意 headers / params 传进来的是新数组：直接赋值属性即可，
   * 不要写成 `request = next`（那是替换了对象，不是替换属性）。
   * @param {string} collectionId
   * @param {string} requestId
   * @param {object} patch
   * @returns {object|null}
   */
  function updateRequest(collectionId, requestId, patch) {
    const { request } = findRequest(collectionId, requestId)
    if (!request) return null
    Object.assign(request, pick(patch, REQUEST_PATCHABLE))
    return request
  }

  /**
   * 删除请求。
   * @param {string} collectionId
   * @param {string} requestId
   * @returns {boolean}
   */
  function removeRequest(collectionId, requestId) {
    const collection = byId(collectionId)
    if (!collection) return false
    const index = collection.requests.findIndex((item) => item.id === requestId)
    if (index < 0) return false
    collection.requests.splice(index, 1)
    return true
  }

  /**
   * 用一份外部数据替换全部集合（导入 JSON / 重置时使用）。
   * 同上一条 2.2.5 的结论：这里必须 splice 就地替换，复用同一个代理数组，
   * 而不是 `collections = [...]`；后者会让所有已经持有数组引用的组件失联。
   * @param {Array} next
   */
  function replaceAll(next) {
    const rows = Array.isArray(next) ? next : []
    collections.splice(0, collections.length, ...rows)
  }

  /**
   * 持久化插件调用的恢复入口。
   * 为什么做字段兜底：旧快照可能缺 requests / baseUrl，直接赋值会让模板崩。
   * @param {{ collections?: Array }} snapshot
   */
  function hydrate(snapshot) {
    if (!snapshot || !Array.isArray(snapshot.collections)) return
    const normalized = snapshot.collections.map((raw) => ({
      id: raw.id ?? uid('col'),
      name: raw.name ?? '未命名集合',
      description: raw.description ?? '',
      baseUrl: raw.baseUrl ?? '',
      color: raw.color ?? 'indigo',
      requests: (Array.isArray(raw.requests) ? raw.requests : []).map((request) => ({
        id: request.id ?? uid('req'),
        name: request.name ?? '未命名请求',
        method: request.method ?? 'GET',
        url: request.url ?? '',
        headers: Array.isArray(request.headers) ? request.headers : [],
        params: Array.isArray(request.params) ? request.params : [],
        body: request.body ?? '',
        bodyType: request.bodyType ?? 'json',
      })),
    }))
    replaceAll(normalized)
  }

  return {
    collections,
    totalRequests,
    byId,
    findRequest,
    createCollection,
    updateCollection,
    removeCollection,
    addRequest,
    updateRequest,
    removeRequest,
    replaceAll,
    hydrate,
  }
})
