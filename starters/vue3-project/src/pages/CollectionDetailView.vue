<script setup>
import { computed, toRef } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import RequestList from '../components/RequestList.vue'
import { useCollectionsStore } from '../stores/collections'
import { useToast } from '../composables/useToast'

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
