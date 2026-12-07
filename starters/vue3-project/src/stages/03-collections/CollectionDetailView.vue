<script setup>
/**
 * 阶段 03-collections · 集合与请求列表
 *
 * 本文件职责：集合详情：路由参数、添加请求、请求列表。
 * 本阶段目标：用 Pinia 管理集合，完成列表、搜索、创建、删除与集合详情。
 * 关键知识点：Setup Store、getters、actions、storeToRefs、路由参数、作用域插槽
 * 阅读顺序：collections.js → CollectionsView.vue → CollectionDetailView.vue → RequestList.vue
 *
 * 阅读提示：先看阶段 README，再顺着本文件的注释和数据流读；不要只看最后的模板。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 *
 */

import { computed, toRef } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import RequestList from './RequestList.vue'
import { useCollectionsStore } from './collections.js'
import { useToast } from '../07-feedback/useToast.js'

const props = defineProps({
  collectionId: { type: String, required: true },
})

const collectionsStore = useCollectionsStore()
const router = useRouter()
const toast = useToast()

// toRef 只把一个 prop 变成 ref，不需要把整个 props 都拆开。
const collectionId = toRef(props, 'collectionId')
const collection = computed(() => collectionsStore.byId(collectionId.value))
const requests = computed(() => collection.value?.requests ?? [])

function addRequest() {
  const request = collectionsStore.addRequest(collectionId.value, {
    name: '新请求',
    method: 'GET',
    url: '{{baseUrl}}/posts/1',
    headers: [{ key: 'Accept', value: 'application/json' }],
    body: '',
  })
  if (!request) return
  toast.show('请求已创建')
  router.push({
    name: 'request-detail',
    params: { collectionId: collectionId.value, requestId: request.id },
  })
}

function removeCollection() {
  if (!collection.value) return
  if (!window.confirm(`删除集合「${collection.value.name}」？`)) return
  collectionsStore.removeCollection(collectionId.value)
  toast.show('集合已删除')
  router.push({ name: 'collections' })
}
</script>

<template>
  <div v-if="collection">
    <p class="hint"><RouterLink to="/collections">← 返回集合</RouterLink></p>
    <div class="page-head">
      <h1>{{ collection.name }}</h1>
      <p class="lead">{{ collection.description || '没有说明。' }}</p>
    </div>

    <div class="detail-meta">
      {{ requests.length }} 个请求 · 集合 id：<code>{{ collection.id }}</code>
    </div>

    <div class="actions" style="margin-bottom: 16px">
      <button class="btn" type="button" @click="addRequest">新建请求</button>
      <button class="btn danger" type="button" @click="removeCollection">删除集合</button>
    </div>

    <RequestList :collection-id="collectionId" :requests="requests">
      <!-- 作用域插槽拿到 request，再决定右侧操作。 -->
      <template #actions>
        <RouterLink to="/">去工作台发送</RouterLink>
      </template>
    </RequestList>
  </div>
  <p v-else class="empty">集合不存在。</p>
</template>
