<script setup>
import { reactive, ref, toRef, watch } from 'vue'
import { onBeforeRouteLeave, RouterLink, useRouter } from 'vue-router'
import AppInput from '../components/AppInput.vue'
import KeyValueEditor from '../components/KeyValueEditor.vue'
import { useCollectionsStore } from '../stores/collections'
import { useToast } from '../composables/useToast'

const props = defineProps({
  collectionId: { type: String, required: true },
  requestId: { type: String, required: true },
})

const collectionsStore = useCollectionsStore()
const router = useRouter()
const toast = useToast()

const collectionId = toRef(props, 'collectionId')
const requestId = toRef(props, 'requestId')
const saved = () =>
  collectionsStore.requestById(collectionId.value, requestId.value)

const draft = reactive({
  name: '',
  method: 'GET',
  url: '',
  params: [],
  headers: [],
  body: '',
})
const dirty = ref(false)

// 路由参数变化时重新取数据；首次也会执行。
// 这里用 watch 而不是 computed，因为需要把数据复制到可编辑的 reactive 草稿。
watch(
  [collectionId, requestId],
  () => {
    const source = saved()
    if (!source) return
    Object.assign(draft, {
      name: source.name,
      method: source.method,
      url: source.url,
      params: (source.params || []).map((row) => ({ ...row })),
      headers: (source.headers || []).map((row) => ({ ...row })),
      body: source.body || '',
    })
    dirty.value = false
  },
  { immediate: true },
)

function markDirty() {
  dirty.value = true
}

function save() {
  collectionsStore.updateRequest(collectionId.value, requestId.value, {
    name: draft.name,
    method: draft.method,
    url: draft.url,
    params: draft.params.map((row) => ({ ...row })),
    headers: draft.headers.map((row) => ({ ...row })),
    body: draft.body,
  })
  dirty.value = false
  toast.show('请求已保存')
}

function remove() {
  if (!window.confirm('删除这个请求？')) return
  collectionsStore.removeRequest(collectionId.value, requestId.value)
  toast.show('请求已删除')
  router.push({ name: 'collection-detail', params: { collectionId: collectionId.value } })
}

// 组件内守卫：只在“有未保存改动”时拦截。
onBeforeRouteLeave(() => {
  if (!dirty.value) return true
  return window.confirm('这个请求还没保存，确定离开吗？')
})
</script>

<template>
  <div>
    <p class="hint">
      <RouterLink :to="{ name: 'collection-detail', params: { collectionId } }">
        ← 返回集合
      </RouterLink>
    </p>

    <div class="page-head">
      <h1>编辑请求</h1>
      <p class="lead">修改后保存；直接离开会触发组件内守卫。</p>
    </div>

    <div class="detail-meta">
      集合 <code>{{ collectionId }}</code> · 请求 <code>{{ requestId }}</code>
    </div>

    <div class="section">
      <div class="field">
        <span>名称</span>
        <AppInput v-model="draft.name" aria-label="请求名称" @input="markDirty" />
      </div>

      <div class="request-line">
        <select v-model="draft.method" class="select method" @change="markDirty">
          <option v-for="item in ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']" :key="item" :value="item">
            {{ item }}
          </option>
        </select>
        <AppInput v-model="draft.url" aria-label="请求 URL" @input="markDirty" />
      </div>

      <KeyValueEditor
        title="Query 参数"
        :rows="draft.params"
        @update:rows="draft.params = $event; markDirty()"
      />
      <KeyValueEditor
        title="请求头"
        :rows="draft.headers"
        @update:rows="draft.headers = $event; markDirty()"
      />

      <label class="field">
        <span>Body</span>
        <textarea v-model="draft.body" class="textarea" rows="6" @input="markDirty" />
      </label>

      <div class="actions">
        <button class="btn" type="button" @click="save">保存</button>
        <button class="btn danger" type="button" @click="remove">删除请求</button>
      </div>
    </div>
  </div>
</template>
