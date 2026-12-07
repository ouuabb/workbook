<script setup>
/**
 * 书单页。
 *
 * 知识点：
 * - storeToRefs 解构 state/getter。
 * - reactive 保存新增表单。
 * - watch 同步 URL query，刷新后筛选条件还在。
 * - 模板 ref 调用 BaseInput 暴露的 focus()。
 */
import { reactive, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import AppPanel from '../components/AppPanel.vue'
import BaseInput from '../components/BaseInput.vue'
import BookCard from '../components/BookCard.vue'
import { useToast } from '../composables/useToast.js'
import { useBooksStore } from '../stores/books.js'

const route = useRoute()
const router = useRouter()
const booksStore = useBooksStore()
const { filteredBooks, stats } = storeToRefs(booksStore)
const { notify } = useToast()

const keyword = ref(String(route.query.q || ''))
const searchRef = ref(null)
const draft = reactive({
  title: '',
  author: '',
})

const filters = [
  { value: 'all', label: '全部' },
  { value: 'reading', label: '在读' },
  { value: 'done', label: '读完' },
  { value: 'wish', label: '想读' },
]

// 输入时同步 store 和 URL。replace 不新增历史记录。
watch(keyword, (value) => {
  booksStore.setKeyword(value)
  router.replace({
    query: {
      ...route.query,
      q: value || undefined,
    },
  })
})

// 浏览器后退或直接打开带 q 的地址时，把 query 写回输入框。
watch(
  () => route.query.q,
  (value) => {
    const next = String(value || '')
    if (next !== keyword.value) {
      keyword.value = next
      booksStore.setKeyword(next)
    }
  },
)

// 初始化筛选条件。如果 URL 带 status，就恢复它。
watch(
  () => route.query.status,
  (value) => {
    const status = ['all', 'reading', 'done', 'wish'].includes(String(value))
      ? String(value)
      : 'all'
    booksStore.setFilter(status)
  },
  { immediate: true },
)

function changeFilter(value) {
  booksStore.setFilter(value)
  router.replace({
    query: {
      ...route.query,
      status: value === 'all' ? undefined : value,
    },
  })
}

function addBook() {
  const book = booksStore.addBook(draft)
  if (!book) {
    notify('书名不能为空')
    return
  }

  draft.title = ''
  draft.author = ''
  notify(`已加入《${book.title}》`)
}

function removeBook(id) {
  if (!window.confirm('删除这本书？')) return
  booksStore.removeBook(id)
  notify('已删除')
}

function editBook(id) {
  router.push({ name: 'book-detail', params: { id } })
}

function toggleBook(id) {
  booksStore.toggleStatus(id)
}

function focusSearch() {
  // BaseInput 内部 defineExpose({ focus })，父组件通过 ref 调用。
  searchRef.value?.focus()
}
</script>

<template>
  <section class="page">
    <div class="page-head">
      <div>
        <h1>书单</h1>
        <p class="muted">共 {{ stats.total }} 本，当前显示 {{ filteredBooks.length }} 本。</p>
      </div>
      <button class="btn btn--small" @click="focusSearch">聚焦搜索</button>
    </div>

    <AppPanel title="找书">
      <div class="toolbar">
        <BaseInput
          ref="searchRef"
          v-model="keyword"
          placeholder="搜索书名、作者或标签"
          aria-label="搜索书单"
        />
        <div class="filters" role="group" aria-label="按状态筛选">
          <button
            v-for="item in filters"
            :key="item.value"
            class="chip"
            :class="{ 'chip--active': booksStore.filter === item.value }"
            @click="changeFilter(item.value)"
          >
            {{ item.label }}
          </button>
        </div>
      </div>
    </AppPanel>

    <div v-if="!filteredBooks.length" class="empty">没有符合条件的书。</div>

    <div v-else class="book-grid">
      <BookCard
        v-for="book in filteredBooks"
        :key="book.id"
        :book="book"
        @edit="editBook"
        @remove="removeBook"
        @toggle="toggleBook"
      >
        <template #meta="{ book: current }">
          <span>{{ current.tags.join(' / ') }}</span>
        </template>
      </BookCard>
    </div>

    <AppPanel title="新增一本" note="新增只保存到 localStorage，不请求后端。">
      <form class="form form--row" @submit.prevent="addBook">
        <BaseInput v-model="draft.title" label="书名" placeholder="例如：小王子" />
        <BaseInput v-model="draft.author" label="作者" placeholder="可选" />
        <button class="btn btn--primary" type="submit">加入书单</button>
      </form>
    </AppPanel>
  </section>
</template>
