<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { marked } from 'marked'
import CodeEditor from './components/CodeEditor.vue'

const PROGRESS_KEY = 'workbook-workbench-progress-v1'
const progressOptions = [
  { value: 'todo', label: '未开始' },
  { value: 'doing', label: '在做' },
  { value: 'done', label: '已通过' },
  { value: 'review', label: '待复习' },
]
const docTabs = [
  { key: 'knowledge', label: '知识索引' },
  { key: 'readme', label: 'README' },
  { key: 'acceptance', label: '验收单' },
]

const trackDescriptions = {
  'vue3-core': '组合式 API、响应式、组件、插槽与内置组件。',
  'vue-router4': '路由表、动态路由、守卫与数据获取。',
  pinia: 'Store、state / getters / actions、插件与跨 store。',
  'vue2-core': '选项式 API、组件通信、生命周期与混入。',
  'vue-router3': '路由匹配、嵌套路由、守卫与组件内钩子。',
  vuex: 'state / getters / mutations / actions 与模块。',
  javascript: '基础语法与流程控制，一条线持续补充。',
}

const meta = ref({ tracks: [], exercises: [] })
const loading = ref(true)
const loadError = ref('')
const search = ref('')
const selected = ref(null)
const trackId = ref('')
const mainEl = ref(null)
const exercise = ref(null)
const loadingExercise = ref(false)
const exerciseError = ref('')
const files = ref([])
const activeFile = ref('')
const fileContent = ref('')
const savedContent = ref('')
const docs = ref({ readme: '', knowledge: '', acceptance: '' })
const rightTab = ref('knowledge')
const preview = ref(null)
const previewLoading = ref(false)
const previewError = ref('')
const saving = ref(false)
const saveMessage = ref('')
const progress = ref(loadProgress())

let loadSeq = 0
let previewSeq = 0

function loadProgress() {
  try {
    const value = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}')
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

const tracks = computed(() => meta.value.tracks)
const searchTerm = computed(() => search.value.trim().toLowerCase())

const searchGroups = computed(() => {
  if (!searchTerm.value) return []
  const groups = new Map()
  for (const item of meta.value.exercises) {
    const haystack = [item.cardNumber, item.cardTitle, item.stage, item.trackTitle]
      .join(' ')
      .toLowerCase()
    if (!haystack.includes(searchTerm.value)) continue
    const label = `${item.trackTitle} · ${item.stage}`
    if (!groups.has(label)) groups.set(label, [])
    groups.get(label).push(item)
  }
  return [...groups.entries()].map(([label, items]) => ({ label, items }))
})

const searchCount = computed(() =>
  searchGroups.value.reduce((count, group) => count + group.items.length, 0),
)

const progressCounts = computed(() => {
  const counts = { todo: 0, doing: 0, done: 0, review: 0 }
  for (const item of meta.value.exercises) {
    const key = statusOf(item)
    if (key in counts) counts[key] += 1
  }
  return counts
})

const summaryTracks = computed(() =>
  tracks.value.map((track) => {
    const items = meta.value.exercises.filter((item) => item.track === track.id)
    const stageMap = new Map()
    for (const item of items) {
      if (!stageMap.has(item.stage)) stageMap.set(item.stage, [])
      stageMap.get(item.stage).push(item)
    }
    const done = items.filter((item) => statusOf(item) === 'done').length
    return {
      ...track,
      desc: trackDescriptions[track.id] || '',
      done,
      percent: items.length ? Math.round((done / items.length) * 100) : 0,
      stages: [...stageMap.entries()].map(([name, stageItems]) => ({
        name,
        items: stageItems,
        count: stageItems.length,
      })),
    }
  }),
)

const currentTrackData = computed(() =>
  summaryTracks.value.find((track) => track.id === trackId.value) || null,
)

const donePercent = computed(() => {
  const total = meta.value.exercises.length
  return total ? Math.round((progressCounts.value.done / total) * 100) : 0
})

const isDirty = computed(() => fileContent.value !== savedContent.value)

const docHtml = computed(() => {
  const docKey = docTabs.some((tab) => tab.key === rightTab.value) ? rightTab.value : 'knowledge'
  const text = docs.value[docKey] || ''
  if (!text.trim()) {
    const label = docTabs.find((tab) => tab.key === docKey)?.label || '文档'
    return `<p class="muted">这个练习没有${label}文件。</p>`
  }
  try {
    return marked.parse(text)
  } catch {
    return `<pre>${text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</pre>`
  }
})

function statusKey(entry) {
  return `${entry.track}/${entry.slug}`
}

function statusOf(entry) {
  return progress.value[statusKey(entry)] || 'todo'
}

function setStatus(value) {
  if (!selected.value) return
  progress.value = { ...progress.value, [statusKey(selected.value)]: value }
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress.value))
  } catch {
    // 浏览器禁用 localStorage 时，进度只在当前页面保留。
  }
}

function pickDefaultFile(list) {
  for (const name of ['src/App.vue', 'src/main.js', 'src/main.ts', 'index.html']) {
    if (list.some((file) => file.path === name)) return name
  }
  return list[0]?.path || ''
}

function stopPreviewQuietly() {
  previewSeq += 1
  preview.value = null
  previewError.value = ''
  previewLoading.value = false
  if (exercise.value || selected.value) {
    fetch('/api/preview/stop', { method: 'POST' }).catch(() => {})
  }
}

async function loadMeta() {
  loading.value = true
  loadError.value = ''
  try {
    const response = await fetch('/api/exercises')
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.error || '读取练习清单失败')
    meta.value = data
  } catch (error) {
    loadError.value = error.message || '读取练习清单失败'
  } finally {
    loading.value = false
  }
}

function scrollMainTop() {
  nextTick(() => {
    if (mainEl.value) mainEl.value.scrollTop = 0
  })
}

function clearExercise() {
  stopPreviewQuietly()
  loadSeq += 1
  selected.value = null
  exercise.value = null
  loadingExercise.value = false
  exerciseError.value = ''
  files.value = []
  activeFile.value = ''
  fileContent.value = ''
  savedContent.value = ''
  docs.value = { readme: '', knowledge: '', acceptance: '' }
  rightTab.value = 'knowledge'
  saveMessage.value = ''
}

function goTrack(id) {
  const track = tracks.value.find((entry) => entry.id === id)
  if (!track) return
  if (selected.value && isDirty.value && !window.confirm('当前文件有未保存的修改，返回该线索引会丢失。继续吗？')) return

  if (selected.value || exercise.value) clearExercise()
  trackId.value = id
  search.value = ''
  history.replaceState(null, '', '#' + id)
  document.title = track.title + ' · Workbook 工作台'
  scrollMainTop()
}

function goSummary() {
  if (!selected.value && !trackId.value) return
  if (selected.value && isDirty.value && !window.confirm('当前文件有未保存的修改，返回汇总会丢失。继续吗？')) return

  if (selected.value || exercise.value) clearExercise()
  trackId.value = ''
  search.value = ''
  history.replaceState(null, '', location.pathname + location.search)
  document.title = 'Workbook 本地工作台'
  scrollMainTop()
}

async function selectExercise(item) {
  if (!item) return
  if (isDirty.value && !window.confirm('当前文件有未保存的修改，切换后会丢失。继续吗？')) return

  stopPreviewQuietly()
  const seq = ++loadSeq
  selected.value = item
  scrollMainTop()
  loadingExercise.value = true
  exerciseError.value = ''
  saveMessage.value = ''
  exercise.value = null
  files.value = []
  activeFile.value = ''
  fileContent.value = ''
  savedContent.value = ''
  docs.value = { readme: '', knowledge: '', acceptance: '' }
  rightTab.value = 'knowledge'
  document.title = `${item.cardNumber} ${item.cardTitle} · Workbook 工作台`
  history.replaceState(null, '', `#${item.track}/${item.slug}`)

  try {
    const query = new URLSearchParams({ track: item.track, slug: item.slug })
    const response = await fetch(`/api/exercise?${query}`)
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.error || '读取练习失败')
    if (seq !== loadSeq) return

    exercise.value = data.exercise
    docs.value = data.docs
    files.value = data.files
    const firstFile = pickDefaultFile(data.files)
    activeFile.value = firstFile
    const file = data.files.find((entry) => entry.path === firstFile)
    fileContent.value = file?.content || ''
    savedContent.value = file?.content || ''
  } catch (error) {
    if (seq === loadSeq) exerciseError.value = error.message || '读取练习失败'
  } finally {
    if (seq === loadSeq) loadingExercise.value = false
  }
}

function openFile(path) {
  if (!path || path === activeFile.value) return
  if (isDirty.value && !window.confirm('当前文件有未保存的修改，切换文件会丢失。继续吗？')) return
  const file = files.value.find((entry) => entry.path === path)
  if (!file) return
  activeFile.value = path
  fileContent.value = file.content
  savedContent.value = file.content
  saveMessage.value = ''
}

async function saveFile() {
  if (!selected.value || !activeFile.value || saving.value) return false
  saving.value = true
  saveMessage.value = '保存中…'
  try {
    const response = await fetch('/api/file', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        track: selected.value.track,
        slug: selected.value.slug,
        file: activeFile.value,
        content: fileContent.value,
      }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.error || '保存失败')
    const file = files.value.find((entry) => entry.path === activeFile.value)
    if (file) file.content = fileContent.value
    savedContent.value = fileContent.value
    saveMessage.value = '已保存'
    return true
  } catch (error) {
    saveMessage.value = `保存失败：${error.message || '未知错误'}`
    return false
  } finally {
    saving.value = false
  }
}

async function runPreview() {
  if (!selected.value || !exercise.value || previewLoading.value) return
  if (isDirty.value) {
    const saved = await saveFile()
    if (!saved) return
  }
  rightTab.value = 'preview'
  const seq = ++previewSeq
  previewLoading.value = true
  previewError.value = ''
  preview.value = null
  try {
    const response = await fetch('/api/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ track: selected.value.track, slug: selected.value.slug }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.error || '预览启动失败')
    if (seq !== previewSeq) return
    preview.value = { url: data.url }
  } catch (error) {
    if (seq === previewSeq) previewError.value = error.message || '预览启动失败'
  } finally {
    if (seq === previewSeq) previewLoading.value = false
  }
}

function reloadPreview() {
  if (!preview.value) return
  const url = new URL(preview.value.url)
  url.searchParams.set('t', String(Date.now()))
  preview.value = { url: url.toString() }
}

async function stopPreview() {
  previewSeq += 1
  preview.value = null
  previewError.value = ''
  await fetch('/api/preview/stop', { method: 'POST' }).catch(() => {})
}

function onDocClick(event) {
  const link = event.target.closest?.('a')
  if (!link) return
  const href = link.getAttribute('href') || ''
  if (/^https?:\/\//i.test(href)) {
    event.preventDefault()
    window.open(href, '_blank', 'noopener,noreferrer')
  }
}

function onKeydown(event) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    if (selected.value && activeFile.value) {
      event.preventDefault()
      saveFile()
    }
  }
}

function onBeforeUnload(event) {
  if (!isDirty.value) return
  event.preventDefault()
  event.returnValue = ''
}

onMounted(async () => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('beforeunload', onBeforeUnload)
  await loadMeta()
  const parts = decodeURIComponent(location.hash.slice(1)).split('/').filter(Boolean)
  if (parts.length === 2) {
    const match = meta.value.exercises.find((item) => item.track === parts[0] && item.slug === parts[1])
    if (match) await selectExercise(match)
  } else if (parts.length === 1 && meta.value.tracks.some((track) => track.id === parts[0])) {
    goTrack(parts[0])
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('beforeunload', onBeforeUnload)
  stopPreviewQuietly()
})
</script>

<template>
  <div class="workbench" :class="{ focused: !!selected }">
    <main ref="mainEl" class="main">
      <section v-if="!selected && !currentTrackData" class="summary">
        <header class="summary-head">
          <div class="brand-line">
            <span class="brand-name">Workbook</span>
            <span class="brand-sub">本地练习工作台 · 原有 npm run ex 仍可用</span>
          </div>
          <h1>练习汇总</h1>
        </header>

        <div class="summary-bar">
          <span>七条线 · {{ meta.exercises.length }} 个练习</span>
          <span class="summary-progress">
            已通过 {{ progressCounts.done }} · 在做 {{ progressCounts.doing }} · 待复习
            {{ progressCounts.review }} · 未开始 {{ progressCounts.todo }}
          </span>
        </div>

        <p class="lead">
          这里就是全部练习的汇总。点开一条线，再点一个练习进入工作区；进入后点左上角“← 汇总”回来。原有
          <code>npm run ex -- &lt;线&gt; &lt;slug&gt;</code> 仍然可用。
        </p>

        <div class="overall-meter" :aria-label="`总体进度 ${donePercent}%`">
          <span :style="{ width: `${donePercent}%` }"></span>
        </div>
        <div class="overall-caption">
          <span>总体进度</span>
          <span>{{ progressCounts.done }} / {{ meta.exercises.length }} 已通过</span>
        </div>

        <div class="summary-search">
          <input
            v-model="search"
            class="search"
            type="search"
            placeholder="搜索编号、标题、线或阶段"
            aria-label="搜索全部练习"
          />
          <span v-if="searchTerm" class="search-count">{{ searchCount }} 个结果</span>
        </div>

        <div v-if="loading" class="state-box">正在读取练习清单…</div>
        <div v-else-if="loadError" class="state-box error">{{ loadError }}</div>

        <template v-else-if="searchTerm">
          <div v-if="searchGroups.length" class="search-results">
            <section v-for="group in searchGroups" :key="group.label" class="result-group">
              <h2 class="stage-heading">{{ group.label }} <span>{{ group.items.length }}</span></h2>
              <div class="exercise-links">
                <button
                  v-for="item in group.items"
                  :key="`${item.track}/${item.slug}`"
                  type="button"
                  class="exercise-item"
                  :title="`${item.cardNumber} ${item.cardTitle}`"
                  @click="selectExercise(item)"
                >
                  <span class="dot" :class="`status-${statusOf(item)}`"></span>
                  <span class="order">{{ item.order }}</span>
                  <span class="exercise-name">
                    <span class="exercise-title">{{ item.cardNumber }} {{ item.cardTitle }}</span>
                  </span>
                </button>
              </div>
            </section>
          </div>
          <p v-else class="state-box">没有匹配的练习。</p>
        </template>

        <div v-else class="track-overview">
          <button
            v-for="(track, index) in summaryTracks"
            :key="track.id"
            type="button"
            class="track-row"
            @click="goTrack(track.id)"
          >
            <span class="track-no">{{ String(index + 1).padStart(2, '0') }}</span>
            <span class="track-body">
              <span class="track-title">{{ track.title }}</span>
              <span class="track-desc">{{ track.desc }}</span>
            </span>
            <span class="track-progress">
              <span class="track-count"><strong>{{ track.done }}</strong> / {{ track.count }}</span>
              <span class="meter"><span :style="{ width: `${track.percent}%` }"></span></span>
            </span>
            <span class="track-enter" aria-hidden="true">→</span>
          </button>
        </div>

        <p class="summary-tip">点一条线进入它的练习索引页，再点练习开始；进度只保存在这台设备的浏览器里。</p>
      </section>

      <section v-else-if="!selected && currentTrackData" class="summary track-page">
        <nav class="crumbs" aria-label="面包屑">
          <button type="button" class="crumb-arrow" aria-label="返回汇总" title="返回汇总" @click="goSummary">←</button>
          <button type="button" class="crumb-link" @click="goSummary">汇总</button>
          <span class="crumb-sep">/</span>
          <span class="crumb-current">{{ currentTrackData.title }}</span>
        </nav>
        <h1>{{ currentTrackData.title }}</h1>
        <div class="summary-bar">
          <span>{{ currentTrackData.desc }}</span>
          <span class="summary-progress">已通过 {{ currentTrackData.done }} / {{ currentTrackData.count }}</span>
        </div>
        <div class="overall-meter" :aria-label="`本条线进度 ${currentTrackData.percent}%`">
          <span :style="{ width: `${currentTrackData.percent}%` }"></span>
        </div>
        <div class="overall-caption">
          <span>本条线进度</span>
          <span>{{ currentTrackData.done }} / {{ currentTrackData.count }} 已通过 · {{ currentTrackData.stages.length }} 个阶段</span>
        </div>
        <div class="track-index">
          <section v-for="stage in currentTrackData.stages" :key="stage.name" class="stage-group">
            <h2 class="stage-heading">{{ stage.name }} <span>{{ stage.count }}</span></h2>
            <div class="exercise-links">
              <button
                v-for="item in stage.items"
                :key="`${item.track}/${item.slug}`"
                type="button"
                class="exercise-item"
                :title="`${item.cardNumber} ${item.cardTitle}`"
                @click="selectExercise(item)"
              >
                <span class="dot" :class="`status-${statusOf(item)}`"></span>
                <span class="order">{{ item.order }}</span>
                <span class="exercise-name">
                  <span class="exercise-title">{{ item.cardNumber }} {{ item.cardTitle }}</span>
                </span>
              </button>
            </div>
          </section>
        </div>
        <p class="summary-tip">点一个练习进入工作区；练习页左上角的返回箭头会回到这条线的索引页。</p>
      </section>

      <template v-else>
        <div class="studio">
          <header class="studio-head">
            <nav class="crumbs studio-crumbs" aria-label="面包屑">
              <button
                type="button"
                class="crumb-arrow"
                aria-label="返回该线索引"
                title="返回该线索引"
                @click="goTrack(selected.track)"
              >←</button>
              <button type="button" class="crumb-link" @click="goSummary">汇总</button>
              <span class="crumb-sep">/</span>
              <button type="button" class="crumb-link" @click="goTrack(selected.track)">{{ selected.trackTitle }}</button>
              <span class="crumb-sep">/</span>
              <span class="crumb-current">{{ selected.stage }}</span>
              <a
                v-if="exercise?.cardUrl"
                :href="exercise.cardUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="card-link"
              >线上知识卡 ↗</a>
            </nav>
            <div class="studio-titlebar">
              <h1>{{ selected.cardNumber }} {{ selected.cardTitle }}</h1>
              <div class="studio-actions">
                <label class="progress-select">
                  <span>进度</span>
                  <select :value="statusOf(selected)" @change="setStatus($event.target.value)">
                    <option v-for="option in progressOptions" :key="option.value" :value="option.value">
                      {{ option.label }}
                    </option>
                  </select>
                </label>
                <button type="button" class="btn" :disabled="!activeFile || saving" @click="saveFile">
                  {{ saving ? '保存中…' : '保存' }}
                </button>
                <button
                  type="button"
                  class="btn primary"
                  :disabled="previewLoading || !exercise"
                  @click="runPreview"
                >
                  {{ previewLoading ? '启动中…' : preview ? '重启预览' : '运行预览' }}
                </button>
              </div>
            </div>
            <p class="studio-path">{{ exercise?.repoPath || `${selected.track}/${selected.slug}` }}</p>
          </header>

          <p v-if="exercise && !exercise.previewReady" class="notice warn">
            当前线尚未安装 Vite 依赖；预览前执行
            <code>npm install --prefix tracks/{{ selected.track }}</code>。
          </p>

          <div v-if="loadingExercise" class="empty-panel">正在加载练习…</div>
          <div v-else-if="exercise" class="workspace">
            <section class="pane editor-pane">
              <div class="file-tabs" role="tablist" aria-label="练习文件">
                <button
                  v-for="file in files"
                  :key="file.path"
                  type="button"
                  class="file-tab"
                  :class="{ active: file.path === activeFile }"
                  :title="file.path"
                  @click="openFile(file.path)"
                >
                  {{ file.path }}
                </button>
              </div>
              <div class="code-area">
                <CodeEditor
                  v-if="activeFile"
                  :key="activeFile"
                  :model-value="fileContent"
                  :filename="activeFile"
                  @update:model-value="fileContent = $event"
                />
                <p v-else class="empty-panel">这个练习没有可编辑的代码文件。</p>
              </div>
              <footer class="editor-foot">
                <span class="editor-file">{{ activeFile || '未选择文件' }}</span>
                <span
                  class="editor-state"
                  :class="{ dirty: isDirty, error: saveMessage.startsWith('保存失败') }"
                >
                  {{
                    saveMessage.startsWith('保存失败')
                      ? saveMessage
                      : isDirty
                        ? '有未保存修改 · Ctrl+S 保存'
                        : saveMessage === '已保存'
                          ? '已保存'
                          : '与磁盘一致'
                  }}
                </span>
              </footer>
            </section>

            <section class="pane side-pane">
              <div class="side-tabs" role="tablist" aria-label="文档与预览">
                <button
                  v-for="tab in docTabs"
                  :key="tab.key"
                  type="button"
                  class="side-tab"
                  :class="{ active: rightTab === tab.key }"
                  @click="rightTab = tab.key"
                >
                  {{ tab.label }}
                </button>
                <button
                  type="button"
                  class="side-tab preview-tab"
                  :class="{ active: rightTab === 'preview' }"
                  @click="rightTab = 'preview'"
                >
                  预览 <span v-if="preview" class="live-dot" aria-hidden="true"></span>
                </button>
              </div>

              <div v-if="rightTab === 'preview'" class="preview-pane">
                <div class="preview-toolbar">
                  <span v-if="preview" class="preview-url" :title="preview.url">{{ preview.url }}</span>
                  <span v-else-if="previewLoading" class="preview-status">正在启动 Vite…</span>
                  <span v-else class="preview-status">未运行</span>
                  <div class="preview-actions">
                    <button type="button" class="btn btn-sm" :disabled="!preview" @click="reloadPreview">
                      刷新
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm"
                      :disabled="!preview && !previewLoading"
                      @click="stopPreview"
                    >
                      停止
                    </button>
                  </div>
                </div>
                <div class="preview-body">
                  <div v-if="previewLoading" class="empty-panel">正在启动当前练习的 Vite 预览…</div>
                  <div v-else-if="previewError" class="preview-error">
                    <p class="error-title">预览启动失败</p>
                    <pre>{{ previewError }}</pre>
                    <p class="muted">
                      依赖还没装时，先执行
                      <code>npm install --prefix tracks/{{ selected.track }}</code>，再点右上角“运行预览”。
                    </p>
                  </div>
                  <iframe
                    v-else-if="preview"
                    :src="preview.url"
                    title="练习预览"
                    class="preview-frame"
                  ></iframe>
                  <div v-else class="empty-panel preview-empty">
                    <p>还没有运行预览。</p>
                    <p class="muted">点右上角“运行预览”，或先 <strong>Ctrl+S</strong> 保存，再点运行。</p>
                    <button
                      type="button"
                      class="btn primary"
                      :disabled="previewLoading || !exercise"
                      @click="runPreview"
                    >
                      运行预览
                    </button>
                  </div>
                </div>
              </div>

              <div v-else class="docs-body markdown" @click="onDocClick" v-html="docHtml"></div>
            </section>
          </div>

          <div v-else class="empty-panel error">{{ exerciseError || '练习读取失败。' }}</div>
        </div>
      </template>
    </main>
  </div>
</template>
