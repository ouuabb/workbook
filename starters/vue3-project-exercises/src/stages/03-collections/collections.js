/**
 * 阶段 03-collections · 集合与请求列表
 *
 * 本文件职责：集合 Store：集合与请求的增删改查，删除集合时清理历史。
 * 本阶段目标：用 Pinia 管理集合，完成列表、搜索、创建、删除与集合详情。
 * 关键知识点：Setup Store、getters、actions、storeToRefs、路由参数、作用域插槽
 * 阅读顺序：collections.js → CollectionsView.vue → CollectionDetailView.vue → RequestList.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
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
 */
export const useCollectionsStore = defineStore('collections', () => {
  const collections = ref(seedCollections())

  const count = computed(() => collections.value.length)
  const requestCount = computed(() =>
    collections.value.reduce((total, collection) => total + collection.requests.length, 0),
  )

  function byId(id) {
    return collections.value.find((collection) => collection.id === id)
  }

  function requestById(collectionId, requestId) {
    return byId(collectionId)?.requests.find((request) => request.id === requestId)
  }

  function addCollection(name, description = '') {
    const collection = {
      id: uid('col'),
      name: String(name || '').trim() || '未命名集合',
      description: String(description || '').trim(),
      requests: [],
    }
    collections.value.push(collection)
    return collection
  }

  function addRequest(collectionId, payload) {
    const collection = byId(collectionId)
    if (!collection) return null
    const request = {
      id: uid('req'),
      name: String(payload.name || '').trim() || '未命名请求',
      method: payload.method || 'GET',
      url: payload.url || '',
      params: Array.isArray(payload.params) ? payload.params.map((row) => ({ ...row })) : [],
      headers: Array.isArray(payload.headers) ? payload.headers.map((row) => ({ ...row })) : [],
      body: payload.body || '',
    }
    collection.requests.push(request)
    return request
  }

  function updateRequest(collectionId, requestId, patch) {
    const collection = byId(collectionId)
    const request = collection?.requests.find((item) => item.id === requestId)
    if (!request) return null
    Object.assign(request, patch)
    return request
  }

  function removeRequest(collectionId, requestId) {
    const collection = byId(collectionId)
    if (!collection) return
    collection.requests = collection.requests.filter((request) => request.id !== requestId)
  }

  function removeCollection(collectionId) {
    collections.value = collections.value.filter((collection) => collection.id !== collectionId)
    // 跨 store 调用：删除集合时顺手清掉它的历史。
    useHistoryStore().removeForCollection(collectionId)
  }

  function reset() {
    collections.value = seedCollections()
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
