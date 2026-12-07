<script setup>
import { computed, onMounted, reactive, ref, toRefs, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import AppInput from '../components/AppInput.vue'
import { useCollectionsStore } from '../stores/collections'
import { useToast } from '../composables/useToast'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const store = useCollectionsStore()
const { collections } = storeToRefs(store)

const q = ref(String(route.query.q || ''))
const form = reactive({ name: '', description: '' })
// 这里再用一次 toRefs：表单对象的字段可以单独 v-model。
const { name, description } = toRefs(form)

const filtered = computed(() => {
  const keyword = q.value.trim().toLowerCase()
  if (!keyword) return collections.value
  return collections.value.filter((collection) => {
    return (
      collection.name.toLowerCase().includes(keyword) ||
      collection.description.toLowerCase().includes(keyword)
    )
  })
})

// 地址栏是筛选条件的唯一来源，刷新和后退都不会丢。
watch(
  () => route.query.q,
  (value) => {
    q.value = String(value || '')
  },
)

// 用户输入时用 replace，避免每个字都压入一条浏览器历史。
watch(q, (value) => {
  router.replace({
    query: {
      ...route.query,
      q: value.trim() || undefined,
    },
  })
})

onMounted(() => {
  q.value = String(route.query.q || '')
})

function createCollection() {
  if (!name.value.trim()) {
    toast.show('集合名不能为空', 'warn')
    return
  }
  const collection = store.addCollection(name.value, description.value)
  name.value = ''
  description.value = ''
  toast.show('集合已创建')
  router.push({ name: 'collection-detail', params: { collectionId: collection.id } })
}

function removeCollection(collection) {
  if (!window.confirm(`删除集合「${collection.name}」及其请求？`)) return
  store.removeCollection(collection.id)
  toast.show('集合已删除')
}
</script>

<template>
  <div class="page-head">
    <h1>集合</h1>
    <p class="lead">把同一类请求放在一起。集合和请求都保存在本地。</p>
  </div>

  <div class="toolbar">
    <label>
      搜索
      <AppInput v-model="q" placeholder="按名称或说明筛选" aria-label="搜索集合" />
    </label>
    <span class="hint">{{ filtered.length }} / {{ collections.length }} 个集合</span>
  </div>

  <div class="section">
    <div class="section-head">
      <h2>全部集合</h2>
      <span class="hint">共 {{ store.requestCount }} 个请求</span>
    </div>

    <ul v-if="filtered.length" class="list">
      <li v-for="collection in filtered" :key="collection.id" class="list-item">
        <div class="list-main">
          <RouterLink
            class="list-title"
            :to="{ name: 'collection-detail', params: { collectionId: collection.id } }"
          >
            {{ collection.name }}
          </RouterLink>
          <span class="list-meta">
            {{ collection.requests.length }} 个请求
            <template v-if="collection.description"> · {{ collection.description }}</template>
          </span>
        </div>
        <div class="list-side">
          <button class="btn ghost" type="button" @click="removeCollection(collection)">删除</button>
        </div>
      </li>
    </ul>
    <p v-else class="empty">{{ q ? '没有匹配的集合。' : '还没有集合。' }}</p>
  </div>

  <form class="section" @submit.prevent="createCollection">
    <div class="section-head">
      <h2>新建集合</h2>
    </div>
    <div class="field">
      <span>名称</span>
      <AppInput v-model="name" placeholder="例如：我的测试接口" aria-label="集合名称" />
    </div>
    <div class="field">
      <span>说明</span>
      <AppInput v-model="description" placeholder="可选" aria-label="集合说明" />
    </div>
    <button class="btn" type="submit">创建集合</button>
  </form>
</template>
