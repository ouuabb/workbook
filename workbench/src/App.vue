<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { marked } from 'marked'
import CodeEditor from './components/CodeEditor.vue'
import CoachPanel from './components/CoachPanel.vue'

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
  { key: 'understanding', label: '理解题' },
  { key: 'acceptance', label: '验收单' },
]
const flowSteps = [
  { key: 'read', label: '读知识索引' },
  { key: 'task', label: '找任务' },
  { key: 'code', label: '改代码' },
  { key: 'check', label: '预览自检' },
  { key: 'answer', label: '答理解题' },
  { key: 'accept', label: '对验收单' },
]

const trackDescriptions = {
  'vue3-nav': '先练 19 个导航卡组块，按族掌握整族写法。',
  'vue3-core': '按章节深入 84 个细节卡，补全机制与边界。',
  'vue3-recitation': '按 23 个核心知识点背诵 Vue 3 的 API、边界与写法。',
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
const pickerOpen = ref(false)
const pickerSearch = ref('')
const pickerTrack = ref('all')
const pickerInput = ref(null)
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
const docs = ref({ readme: '', understanding: '', knowledge: '', acceptance: '' })
const workspaceTab = ref('edit')
const docTab = ref('knowledge')
const preview = ref(null)
const previewLoading = ref(false)
const previewError = ref('')
const previewLogs = ref([])
const showConsole = ref(true)
const saving = ref(false)
const saveMessage = ref('')
const progress = ref(loadProgress())
const flows = ref({})
const coachOpen = ref(false)
const preparing = ref(false)
const prepareError = ref('')

let loadSeq = 0
let previewSeq = 0
let previewLogId = 0
let autosaveTimer = 0
let saveChain = Promise.resolve(true)
let progressChain = Promise.resolve()
let prepareSeq = 0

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

const orderedExercises = computed(() =>
  [...meta.value.exercises].sort((a, b) => a.order - b.order),
)

const pickerTrackOptions = computed(() => [
  { id: 'all', title: '全部' },
  ...tracks.value,
])

const pickerTerm = computed(() => pickerSearch.value.trim().toLowerCase())

const pickerExercises = computed(() => {
  const term = pickerTerm.value
  return orderedExercises.value.filter((item) => {
    if (pickerTrack.value !== 'all' && item.track !== pickerTrack.value) return false
    if (!term) return true
    const haystack = [item.cardNumber, item.cardTitle, item.stage, item.trackTitle]
      .join(' ')
      .toLowerCase()
    return haystack.includes(term)
  })
})

const pickerGroups = computed(() => {
  const groups = new Map()
  for (const item of pickerExercises.value) {
    const label = `${item.trackTitle} · ${item.stage}`
    if (!groups.has(label)) groups.set(label, [])
    groups.get(label).push(item)
  }
  return [...groups.entries()].map(([label, items]) => ({ label, items }))
})

const pickerCount = computed(() => pickerExercises.value.length)

const donePercent = computed(() => {
  const total = meta.value.exercises.length
  return total ? Math.round((progressCounts.value.done / total) * 100) : 0
})

const currentFlow = computed(() =>
  selected.value ? flows.value[statusKey(selected.value)]?.step || 'read' : 'read',
)

const currentFlowIndex = computed(() =>
  flowSteps.findIndex((step) => step.key === currentFlow.value),
)

const isDirty = computed(() => fileContent.value !== savedContent.value)

const saveState = computed(() => {
  if (saveMessage.value.startsWith('保存失败')) return { text: saveMessage.value, tone: 'error' }
  if (isDirty.value) return { text: saving.value ? '保存中…' : '未保存', tone: 'dirty' }
  if (saveMessage.value === '已保存') return { text: '已保存', tone: 'ok' }
  return { text: '', tone: '' }
})

const docHtml = computed(() => {
  const docKey = docTabs.some((tab) => tab.key === docTab.value) ? docTab.value : 'knowledge'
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
  queueProgressSave({ progress: progress.value })
}

function queueProgressSave(patch) {
  const body = JSON.stringify(patch)
  progressChain = progressChain.then(async () => {
    try {
      await fetch('/api/progress', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body,
      })
    } catch {
      // 本地服务不可用时，进度仍保留在当前页面和 localStorage。
    }
  })
  return progressChain
}

async function loadServerState() {
  try {
    const response = await fetch('/api/progress')
    const data = await response.json().catch(() => ({}))
    if (!response.ok) return
    let nextProgress = data.progress && typeof data.progress === 'object' ? data.progress : {}
    const nextFlows = data.flows && typeof data.flows === 'object' ? data.flows : {}
    if (Object.keys(nextProgress).length === 0) {
      const legacy = loadProgress()
      if (Object.keys(legacy).length > 0) {
        nextProgress = legacy
        queueProgressSave({ progress: legacy })
      }
    }
    progress.value = nextProgress
    flows.value = nextFlows
  } catch {
    // 服务端不可用时继续使用 localStorage 中的进度。
  }
}

function setFlowStep(step) {
  if (!selected.value) return
  const key = statusKey(selected.value)
  flows.value = { ...flows.value, [key]: { step } }
  queueProgressSave({ flows: { [key]: { step } } })
}

async function goFlowStep(step) {
  if (!selected.value) return
  setFlowStep(step)
  if (step === 'read') {
    workspaceTab.value = 'docs'
    docTab.value = 'knowledge'
  } else if (step === 'task') {
    workspaceTab.value = 'docs'
    docTab.value = 'readme'
  } else if (step === 'code') {
    workspaceTab.value = 'edit'
  } else if (step === 'check') {
    workspaceTab.value = 'preview'
    if (!preview.value && !previewLoading.value && exercise.value?.previewReady) {
      runPreview({ switchTab: false })
    }
  } else if (step === 'answer') {
    workspaceTab.value = 'docs'
    docTab.value = 'understanding'
  } else if (step === 'accept') {
    workspaceTab.value = 'docs'
    docTab.value = 'acceptance'
  }
}

async function startExercise() {
  if (!selected.value || !exercise.value || preparing.value) return
  const targetExercise = selected.value
  const seq = ++prepareSeq
  preparing.value = true
  prepareError.value = ''
  try {
    const saved = await saveFile()
    if (seq !== prepareSeq || selected.value !== targetExercise) return
    if (!saved) throw new Error('当前修改保存失败，请先处理保存问题再开始。')
    const response = await fetch('/api/exercise/prepare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ track: targetExercise.track, slug: targetExercise.slug }),
    })
    const data = await response.json().catch(() => ({}))
    if (seq !== prepareSeq || selected.value !== targetExercise) return
    if (!response.ok) throw new Error(data.error || '准备本题失败')
    if (data.state) {
      progress.value = { ...progress.value, ...(data.state.progress || {}) }
      flows.value = { ...flows.value, ...(data.state.flows || {}) }
    }
    if (data.preview?.url) {
      previewSeq += 1
      previewLoading.value = false
      previewError.value = ''
      preview.value = { url: data.preview.url }
      clearPreviewLogs()
    }
    const todo = Array.isArray(data.todoFiles)
      ? data.todoFiles.find((file) => files.value.some((item) => item.path === file))
      : ''
    const target = todo || data.activeFile
    if (target && files.value.some((file) => file.path === target)) {
      workspaceTab.value = 'edit'
      await openFile(target)
    }
  } catch (error) {
    if (seq === prepareSeq && selected.value === targetExercise) {
      prepareError.value = error.message || '准备本题失败'
    }
  } finally {
    if (seq === prepareSeq) preparing.value = false
  }
}

function pickDefaultFile(list) {
  for (const name of ['src/App.vue', 'src/main.js', 'src/main.ts', 'index.html']) {
    if (list.some((file) => file.path === name)) return name
  }
  return list[0]?.path || ''
}

function clearPreviewLogs() {
  previewLogs.value = []
}

function toggleConsole() {
  showConsole.value = !showConsole.value
}

function onPreviewMessage(event) {
  const data = event.data
  if (!data || data.source !== 'workbook-preview-console') return
  if (!preview.value) return
  let expectedOrigin = ''
  try {
    expectedOrigin = new URL(preview.value.url).origin
  } catch {
    return
  }
  if (event.origin !== expectedOrigin) return
  if (data.level === 'clear') {
    clearPreviewLogs()
    return
  }
  if (data.level === 'ready') return
  const text = Array.isArray(data.args) ? data.args.join(' ') : String(data.args ?? '')
  previewLogId += 1
  previewLogs.value.push({ id: previewLogId, level: data.level || 'log', text })
  if (previewLogs.value.length > 200) {
    previewLogs.value.splice(0, previewLogs.value.length - 200)
  }
}

async function stopPreviewQuietly() {
  previewSeq += 1
  preview.value = null
  previewError.value = ''
  previewLoading.value = false
  clearPreviewLogs()
  if (exercise.value || selected.value) {
    await fetch('/api/preview/stop', { method: 'POST' }).catch(() => {})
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

function cancelAutosave() {
  if (!autosaveTimer) return
  clearTimeout(autosaveTimer)
  autosaveTimer = 0
}

function scheduleAutosave() {
  cancelAutosave()
  if (!selected.value || !activeFile.value || !isDirty.value) return
  autosaveTimer = setTimeout(() => {
    autosaveTimer = 0
    saveFile()
  }, 100)
}

function clearExercise() {
  cancelAutosave()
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
  docs.value = { readme: '', understanding: '', knowledge: '', acceptance: '' }
  workspaceTab.value = 'edit'
  docTab.value = 'knowledge'
  saveMessage.value = ''
  prepareError.value = ''
  prepareSeq += 1
  preparing.value = false
}

async function ensureSaved() {
  if (!selected.value || !activeFile.value || !isDirty.value) return true
  return saveFile()
}

async function goTrack(id) {
  const track = tracks.value.find((entry) => entry.id === id)
  if (!track) return
  if (!(await ensureSaved())) return

  if (selected.value || exercise.value) clearExercise()
  trackId.value = id
  search.value = ''
  history.replaceState(null, '', '#' + id)
  document.title = track.title + ' · Workbook 工作台'
  scrollMainTop()
}

async function goSummary() {
  if (!selected.value && !trackId.value) return
  if (!(await ensureSaved())) return

  if (selected.value || exercise.value) clearExercise()
  trackId.value = ''
  search.value = ''
  history.replaceState(null, '', location.pathname + location.search)
  document.title = 'Workbook 本地工作台'
  scrollMainTop()
}

async function selectExercise(item) {
  if (!item) return
  if (
    selected.value &&
    selected.value.track === item.track &&
    selected.value.slug === item.slug
  ) {
    return
  }
  if (!(await ensureSaved())) return

  await stopPreviewQuietly()
  const seq = ++loadSeq
  selected.value = item
  trackId.value = item.track
  scrollMainTop()
  loadingExercise.value = true
  exerciseError.value = ''
  saveMessage.value = ''
  prepareError.value = ''
  prepareSeq += 1
  preparing.value = false
  exercise.value = null
  files.value = []
  activeFile.value = ''
  fileContent.value = ''
  savedContent.value = ''
  docs.value = { readme: '', understanding: '', knowledge: '', acceptance: '' }
  workspaceTab.value = 'edit'
  docTab.value = 'knowledge'
  document.title = `${item.cardNumber} ${item.cardTitle} · Workbook 工作台`
  history.replaceState(null, '', `#${item.track}/${item.slug}`)

  try {
    const query = new URLSearchParams({ track: item.track, slug: item.slug })
    const response = await fetch(`/api/exercise?${query}`)
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.error || '读取练习失败')
    if (seq !== loadSeq) return

    exercise.value = { ...data.exercise, previewReady: data.previewReady }
    docs.value = data.docs
    files.value = data.files
    const firstFile = pickDefaultFile(data.files)
    activeFile.value = firstFile
    const file = data.files.find((entry) => entry.path === firstFile)
    fileContent.value = file?.content || ''
    savedContent.value = file?.content || ''
    if (data.previewReady) runPreview({ switchTab: false })
  } catch (error) {
    if (seq === loadSeq) exerciseError.value = error.message || '读取练习失败'
  } finally {
    if (seq === loadSeq) loadingExercise.value = false
  }
}

function isCurrent(item) {
  return Boolean(
    selected.value &&
      selected.value.track === item.track &&
      selected.value.slug === item.slug,
  )
}

async function openPicker() {
  if (!selected.value) return
  pickerSearch.value = ''
  pickerTrack.value = 'all'
  pickerOpen.value = true
  await nextTick()
  pickerInput.value?.focus()
}

function closePicker() {
  pickerOpen.value = false
}

async function pickExercise(item) {
  pickerOpen.value = false
  await selectExercise(item)
}

async function openFile(path) {
  if (!path || path === activeFile.value) return
  if (!(await ensureSaved())) return
  const file = files.value.find((entry) => entry.path === path)
  if (!file) return
  activeFile.value = path
  fileContent.value = file.content
  savedContent.value = file.content
  saveMessage.value = ''
}

async function editDoc() {
  if (!selected.value) return
  const path = docTab.value === 'understanding' ? '理解题.md' : ''
  if (!path) return
  workspaceTab.value = 'edit'
  await openFile(path)
}

async function saveOnce() {
  if (!selected.value || !activeFile.value) return true
  const content = fileContent.value
  const filePath = activeFile.value
  const track = selected.value.track
  const slug = selected.value.slug
  if (content === savedContent.value) return true

  saving.value = true
  saveMessage.value = '保存中…'
  try {
    const response = await fetch('/api/file', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ track, slug, file: filePath, content }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.error || '保存失败')
    const file = files.value.find((entry) => entry.path === filePath)
    if (file) file.content = content
    if (filePath === '理解题.md') docs.value = { ...docs.value, understanding: content }
    if (
      selected.value?.track === track &&
      selected.value?.slug === slug &&
      activeFile.value === filePath
    ) {
      savedContent.value = content
    }
    saveMessage.value = '已保存'
    return true
  } catch (error) {
    saveMessage.value = `保存失败：${error.message || '未知错误'}`
    return false
  } finally {
    saving.value = false
  }
}

function saveFile() {
  cancelAutosave()
  const run = async () => {
    if (!selected.value || !activeFile.value) return true
    let ok = true
    while (isDirty.value && selected.value && activeFile.value) {
      ok = await saveOnce()
      if (!ok) break
    }
    return ok
  }
  const next = saveChain.then(run, run)
  saveChain = next.catch(() => false)
  return next
}

watch(fileContent, () => {
  if (!selected.value || !activeFile.value) return
  if (isDirty.value) scheduleAutosave()
  else cancelAutosave()
})

async function runPreview({ switchTab = true } = {}) {
  if (!selected.value || !exercise.value || previewLoading.value) return
  if (isDirty.value) {
    const saved = await saveFile()
    if (!saved) return
  }
  if (switchTab) workspaceTab.value = 'preview'
  const seq = ++previewSeq
  previewLoading.value = true
  previewError.value = ''
  preview.value = null
  clearPreviewLogs()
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
  clearPreviewLogs()
}

async function stopPreview() {
  previewSeq += 1
  preview.value = null
  previewError.value = ''
  clearPreviewLogs()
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
  if (event.key === 'Escape' && pickerOpen.value) {
    event.preventDefault()
    pickerOpen.value = false
    return
  }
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
  window.addEventListener('message', onPreviewMessage)
  await loadMeta()
  await loadServerState()
  const parts = decodeURIComponent(location.hash.slice(1)).split('/').filter(Boolean)
  if (parts.length === 2) {
    const match = meta.value.exercises.find((item) => item.track === parts[0] && item.slug === parts[1])
    if (match) await selectExercise(match)
  } else if (parts.length === 1 && meta.value.tracks.some((track) => track.id === parts[0])) {
    goTrack(parts[0])
  }
})

onBeforeUnmount(() => {
  cancelAutosave()
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('beforeunload', onBeforeUnload)
  window.removeEventListener('message', onPreviewMessage)
  stopPreviewQuietly()
})
</script>

<template>
  <div class="wb">
    <header class="wb-bar">
      <nav class="wb-bar-left" aria-label="位置">
        <button type="button" class="wb-brand" @click="goSummary">Workbook</button>
        <template v-if="selected">
          <span class="wb-sep">/</span>
          <button type="button" class="wb-crumb" @click="goTrack(selected.track)">{{ selected.trackTitle }}</button>
          <span class="wb-sep">/</span>
          <span class="wb-crumb-current">{{ selected.cardNumber }}</span>
        </template>
        <template v-else-if="currentTrackData">
          <span class="wb-sep">/</span>
          <span class="wb-crumb-current">{{ currentTrackData.title }}</span>
        </template>
        <template v-else>
          <span class="wb-sep">/</span>
          <span class="wb-crumb-current">练习</span>
        </template>
      </nav>

      <div v-if="selected" class="wb-bar-tabs" role="tablist" aria-label="工作区">
        <div class="wb-tab-group">
          <button
            type="button"
            class="wb-tab"
            :class="{ active: workspaceTab === 'edit' }"
            @click="workspaceTab = 'edit'"
          >
            编辑
          </button>
          <button
            type="button"
            class="wb-tab"
            :class="{ active: workspaceTab === 'docs' }"
            @click="workspaceTab = 'docs'"
          >
            文档
          </button>
          <button
            type="button"
            class="wb-tab"
            :class="{ active: workspaceTab === 'preview' }"
            @click="workspaceTab = 'preview'"
          >
            预览
            <span v-if="preview" class="wb-live" aria-hidden="true"></span>
          </button>
        </div>
      </div>

      <div class="wb-bar-right">
        <template v-if="selected">
          <span v-if="saveState.text" class="wb-save-state" :class="saveState.tone">{{ saveState.text }}</span>
          <button
            v-if="saveState.tone === 'error'"
            type="button"
            class="wb-save-btn"
            :disabled="!activeFile"
            @click="saveFile"
          >
            重试
          </button>
          <button type="button" class="wb-pick" @click="openPicker">选题</button>
          <button
            type="button"
            class="wb-pick wb-coach-toggle"
            :class="{ active: coachOpen }"
            :aria-pressed="coachOpen"
            @click="coachOpen = !coachOpen"
          >
            讲解
          </button>
          <select
            class="wb-status"
            :value="statusOf(selected)"
            aria-label="练习进度"
            @change="setStatus($event.target.value)"
          >
            <option v-for="option in progressOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </template>
        <span v-else-if="!loading && !loadError" class="wb-bar-meta">
          {{ progressCounts.done }} / {{ meta.exercises.length }} 已通过
        </span>
      </div>
    </header>

    <main ref="mainEl" class="wb-main">
      <section v-if="!selected && !currentTrackData" class="wb-home">
        <header class="wb-home-head">
          <h1>练习</h1>
          <p>九条线，{{ meta.exercises.length }} 个单点练习</p>
        </header>

        <div class="wb-search-wrap">
          <input
            v-model="search"
            class="wb-search"
            type="search"
            placeholder="搜索编号、标题、线或阶段"
            aria-label="搜索全部练习"
          />
          <span v-if="searchTerm" class="wb-search-count">{{ searchCount }} 个结果</span>
        </div>

        <div v-if="loading" class="wb-empty">正在读取练习清单…</div>
        <div v-else-if="loadError" class="wb-empty wb-error">{{ loadError }}</div>

        <template v-else-if="searchTerm">
          <div v-if="searchGroups.length" class="wb-list">
            <section v-for="group in searchGroups" :key="group.label" class="wb-group">
              <h2 class="wb-group-title">{{ group.label }}</h2>
              <button
                v-for="item in group.items"
                :key="`${item.track}/${item.slug}`"
                type="button"
                class="wb-row"
                :title="`${item.cardNumber} ${item.cardTitle}`"
                @click="selectExercise(item)"
              >
                <span class="dot" :class="`status-${statusOf(item)}`"></span>
                <span class="wb-row-no">{{ item.cardNumber }}</span>
                <span class="wb-row-title">{{ item.cardTitle }}</span>
              </button>
            </section>
          </div>
          <p v-else class="wb-empty">没有匹配的练习。</p>
        </template>

        <div v-else class="wb-tracks">
          <button
            v-for="track in summaryTracks"
            :key="track.id"
            type="button"
            class="wb-track"
            @click="goTrack(track.id)"
          >
            <span class="wb-track-main">
              <span class="wb-track-title">{{ track.title }}</span>
              <span class="wb-track-desc">{{ track.desc }}</span>
            </span>
            <span class="wb-track-side">
              <span class="wb-track-count">{{ track.done }} / {{ track.count }}</span>
              <span class="wb-track-meter"><span :style="{ width: `${track.percent}%` }"></span></span>
            </span>
            <span class="wb-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </section>

      <section v-else-if="!selected && currentTrackData" class="wb-page">
        <header class="wb-page-head">
          <h1>{{ currentTrackData.title }}</h1>
          <p>{{ currentTrackData.desc }}</p>
        </header>
        <div class="wb-progress-row">
          <span class="wb-progress-text">已通过 {{ currentTrackData.done }} / {{ currentTrackData.count }}</span>
          <span class="wb-track-meter"><span :style="{ width: `${currentTrackData.percent}%` }"></span></span>
        </div>
        <div class="wb-list">
          <section v-for="stage in currentTrackData.stages" :key="stage.name" class="wb-group">
            <h2 class="wb-group-title">{{ stage.name }} <span>{{ stage.count }}</span></h2>
            <button
              v-for="item in stage.items"
              :key="`${item.track}/${item.slug}`"
              type="button"
              class="wb-row"
              :title="`${item.cardNumber} ${item.cardTitle}`"
              @click="selectExercise(item)"
            >
              <span class="dot" :class="`status-${statusOf(item)}`"></span>
              <span class="wb-row-no">{{ item.cardNumber }}</span>
              <span class="wb-row-title">{{ item.cardTitle }}</span>
            </button>
          </section>
        </div>
      </section>

      <template v-else>
        <div class="wb-work">
          <div v-if="loadingExercise" class="wb-empty">正在加载练习…</div>
          <div v-else-if="exerciseError" class="wb-empty wb-error">{{ exerciseError }}</div>
          <template v-else-if="exercise">
            <div class="wb-flow">
              <div class="wb-flow-steps" role="tablist" aria-label="练习步骤">
                <button
                  v-for="(step, index) in flowSteps"
                  :key="step.key"
                  type="button"
                  class="wb-flow-step"
                  :class="{
                    active: currentFlow === step.key,
                    done: index < currentFlowIndex,
                  }"
                  @click="goFlowStep(step.key)"
                >
                  <span class="wb-flow-index">{{ index + 1 }}</span>
                  {{ step.label }}
                </button>
              </div>
              <button
                type="button"
                class="wb-flow-start"
                :disabled="preparing"
                @click="startExercise"
              >
                {{ preparing ? '正在准备…' : '开始本题' }}
              </button>
            </div>
            <p v-if="prepareError" class="wb-flow-error">{{ prepareError }}</p>
            <div class="wb-work-row" :class="{ 'with-coach': coachOpen }">
              <div class="wb-work-main">
            <section v-if="workspaceTab === 'edit'" class="wb-panel wb-edit">
              <div class="wb-files" role="tablist" aria-label="练习文件">
                <button
                  v-for="file in files"
                  :key="file.path"
                  type="button"
                  class="wb-file"
                  :class="{ active: file.path === activeFile }"
                  :title="file.path"
                  @click="openFile(file.path)"
                >
                  {{ file.path }}
                </button>
              </div>
              <div class="wb-editor">
                <CodeEditor
                  v-if="activeFile"
                  :key="activeFile"
                  :model-value="fileContent"
                  :filename="activeFile"
                  @update:model-value="fileContent = $event"
                />
                <p v-else class="wb-empty">这个练习没有可编辑的代码文件。</p>
              </div>
            </section>

            <section v-else-if="workspaceTab === 'docs'" class="wb-panel wb-docs">
              <div class="wb-doc-tabs">
                <button
                  v-for="tab in docTabs"
                  :key="tab.key"
                  type="button"
                  class="wb-doc-tab"
                  :class="{ active: docTab === tab.key }"
                  @click="docTab = tab.key"
                >
                  {{ tab.label }}
                </button>
                <div class="wb-doc-actions">
                  <button
                    v-if="docTab === 'understanding'"
                    type="button"
                    class="wb-doc-edit"
                    @click="editDoc"
                  >
                    编辑
                  </button>
                  <a
                    v-if="exercise.cardUrl"
                    :href="exercise.cardUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="wb-doc-link"
                  >线上知识卡 ↗</a>
                </div>
              </div>
              <div class="wb-doc markdown" @click="onDocClick" v-html="docHtml"></div>
            </section>

            <section v-else class="wb-panel wb-preview">
              <div v-if="preview" class="wb-preview-bar">
                <span class="wb-preview-url" :title="preview.url">{{ preview.url }}</span>
                <div class="wb-preview-actions">
                  <button type="button" class="wb-text-btn" @click="toggleConsole">
                    {{ showConsole ? '隐藏控制台' : '控制台' }}
                  </button>
                  <button type="button" class="wb-text-btn" @click="reloadPreview">刷新</button>
                  <button type="button" class="wb-text-btn" @click="stopPreview">停止</button>
                </div>
              </div>
              <div class="wb-preview-body">
                <div v-if="previewLoading" class="wb-empty">正在启动预览…</div>
                <div v-else-if="previewError" class="wb-empty wb-error wb-preview-error">
                  <p>预览启动失败</p>
                  <pre>{{ previewError }}</pre>
                  <p class="wb-hint">
                    依赖未安装时先执行
                    <code>npm install --prefix tracks/{{ selected.track }}</code>
                  </p>
                </div>
                <iframe
                  v-else-if="preview"
                  :src="preview.url"
                  title="练习预览"
                  class="wb-frame"
                ></iframe>
                <div v-else class="wb-empty wb-preview-empty">
                  <p>还没有运行预览。</p>
                  <p v-if="!exercise.previewReady" class="wb-hint">
                    当前线尚未安装依赖，先执行
                    <code>npm install --prefix tracks/{{ selected.track }}</code>
                  </p>
                  <button
                    type="button"
                    class="btn primary"
                    :disabled="previewLoading"
                    @click="runPreview"
                  >
                    运行预览
                  </button>
                </div>
              </div>
              <div
                v-if="showConsole && (preview || previewLoading || previewLogs.length)"
                class="wb-console"
              >
                <div class="wb-console-head">
                  <span>控制台</span>
                  <button type="button" class="wb-text-btn" @click="clearPreviewLogs">清空</button>
                </div>
                <div class="wb-console-list">
                  <div v-if="!previewLogs.length" class="wb-console-empty">暂无输出</div>
                  <div
                    v-for="log in previewLogs"
                    :key="log.id"
                    class="wb-console-line"
                    :class="`wb-console-${log.level}`"
                  >
                    <span class="wb-console-level">{{ log.level }}</span>
                    <span class="wb-console-text">{{ log.text }}</span>
                  </div>
                </div>
              </div>
            </section>
              </div>
              <CoachPanel
                v-if="coachOpen"
                :key="`${selected.track}/${selected.slug}`"
                :exercise="exercise"
                :active-file="activeFile"
                :flow-step="currentFlow"
                :status="statusOf(selected)"
                :console-logs="previewLogs"
                :ensure-saved="ensureSaved"
              />
            </div>
          </template>
        </div>
      </template>
    </main>

    <div v-if="pickerOpen" class="wb-picker-backdrop" @click.self="closePicker">
      <section class="wb-picker" role="dialog" aria-modal="true" aria-label="选择练习">
        <header class="wb-picker-head">
          <h2>选择练习</h2>
          <button type="button" class="wb-picker-close" aria-label="关闭" @click="closePicker">×</button>
        </header>
        <div class="wb-picker-search-row">
          <input
            ref="pickerInput"
            v-model="pickerSearch"
            class="wb-search"
            type="search"
            placeholder="搜索编号、标题或阶段"
            aria-label="搜索练习"
          />
          <span class="wb-search-count">{{ pickerCount }} 题</span>
        </div>
        <div class="wb-picker-tracks" role="tablist" aria-label="按线筛选">
          <button
            v-for="track in pickerTrackOptions"
            :key="track.id"
            type="button"
            class="wb-chip"
            :class="{ active: pickerTrack === track.id }"
            @click="pickerTrack = track.id"
          >
            {{ track.title }}
          </button>
        </div>
        <div class="wb-picker-list">
          <div v-if="pickerGroups.length" class="wb-list">
            <section v-for="group in pickerGroups" :key="group.label" class="wb-group">
              <h3 class="wb-group-title">{{ group.label }} <span>{{ group.items.length }}</span></h3>
              <button
                v-for="item in group.items"
                :key="`${item.track}/${item.slug}`"
                type="button"
                class="wb-row"
                :class="{ current: isCurrent(item) }"
                @click="pickExercise(item)"
              >
                <span class="dot" :class="`status-${statusOf(item)}`"></span>
                <span class="wb-row-no">{{ item.cardNumber }}</span>
                <span class="wb-row-title">{{ item.cardTitle }}</span>
                <span v-if="isCurrent(item)" class="wb-row-flag">当前</span>
              </button>
            </section>
          </div>
          <p v-else class="wb-empty">没有匹配的练习。</p>
        </div>
      </section>
    </div>
  </div>
</template>
