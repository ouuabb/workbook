<script setup>
import { computed, onMounted, reactive, ref, toRefs, watch, watchEffect } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import AppInput from '../components/AppInput.vue'
import KeyValueEditor from '../components/KeyValueEditor.vue'
import ResponsePanel from '../components/ResponsePanel.vue'
import { useRequestRunner } from '../composables/useRequestRunner'
import { useToast } from '../composables/useToast'
import { useCollectionsStore } from '../stores/collections'
import { useEnvironmentsStore } from '../stores/environments'
import { useHistoryStore } from '../stores/history'
import { useSettingsStore } from '../stores/settings'
import { appendQuery, interpolate } from '../utils/format'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const settings = useSettingsStore()

const collectionsStore = useCollectionsStore()
const environmentStore = useEnvironmentsStore()
const historyStore = useHistoryStore()

const { collections } = storeToRefs(collectionsStore)
const { items: environments, activeId } = storeToRefs(environmentStore)

const activeEnvironment = computed(() => environmentStore.activeEnvironment)
const variables = computed(() => activeEnvironment.value?.variables || {})
const collectionId = ref('')
const urlInput = ref(null)

// reactive 适合“一组会一起变化的字段”；
// 下面的 ref（loading、response、elapsed）适合单个值。
const draft = reactive({
  method: 'GET',
  url: '{{baseUrl}}/posts/1',
  params: [],
  headers: [{ key: 'Accept', value: 'application/json' }],
  body: '',
})

// toRefs 把 reactive 对象拆成多个 ref，又保持和原对象连接。
// 页面模板里就能直接对单个字段做 v-model。
const { method, url, body } = toRefs(draft)

const resolvedUrl = computed(() => appendQuery(interpolate(url.value, variables.value), draft.params))
const { loading, response, error, elapsed, send, stop } = useRequestRunner()

// watchEffect 自动收集依赖：标题会跟着方法、URL 一起变。
watchEffect(() => {
  document.title = `${method.value} ${url.value || '新请求'} · API 调试台`
})

function loadReplay(id) {
  const entry = historyStore.entries.find((item) => item.id === id)
  if (!entry) return
  const request = entry.request || entry
  method.value = request.method || 'GET'
  url.value = request.url || ''
  draft.params = (request.params || []).map((row) => ({ ...row }))
  draft.headers = (request.headers || []).map((row) => ({ ...row }))
  body.value = request.body || ''
  if (entry.collectionId) collectionId.value = entry.collectionId
  toast.show('已载入历史请求')
  router.replace({ name: 'home' })
}

// watch 适合“某个值变化后执行一个有明确副作用的动作”。
watch(
  () => route.query.replay,
  (id) => {
    if (id) loadReplay(String(id))
  },
)

onMounted(() => {
  // 模板 ref + defineExpose：挂载后把焦点放回 URL。
  urlInput.value?.focus()
  collectionId.value = collections.value[0]?.id || ''
  if (route.query.replay) loadReplay(String(route.query.replay))
})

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
    timeout: settings.timeout,
  })

  if (response.value) {
    historyStore.record({
      method: method.value,
      url: url.value,
      status: response.value.status,
      elapsed: elapsed.value,
      collectionId: collectionId.value,
      request: JSON.parse(JSON.stringify(draft)),
    })
    toast.show('请求完成')
  }
}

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
  <div class="page-head">
    <h1>请求工作台</h1>
    <p class="lead">把 URL、参数、请求头和 body 拼起来，发出去，再看响应。</p>
  </div>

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
    <span class="hint">支持 <code v-pre>{{baseUrl}}</code> 占位符</span>
  </div>

  <div class="workspace">
    <section>
      <div class="request-line">
        <select v-model="method" class="select method" aria-label="请求方法">
          <option v-for="item in ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']" :key="item" :value="item">
            {{ item }}
          </option>
        </select>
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
      <p class="hint">
        实际请求：<code>{{ resolvedUrl || '—' }}</code>
      </p>

      <KeyValueEditor
        title="Query 参数"
        :rows="draft.params"
        @update:rows="draft.params = $event"
      />
      <KeyValueEditor
        title="请求头"
        :rows="draft.headers"
        @update:rows="draft.headers = $event"
      />

      <label class="field">
        <span>Body</span>
        <textarea
          v-model="body"
          class="textarea"
          rows="5"
          placeholder="GET 不需要 body；POST/PUT 可以填 JSON"
        />
      </label>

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

    <ResponsePanel
      :loading="loading"
      :error="error"
      :response="response"
      :elapsed="elapsed"
    />
  </div>
</template>
