<script setup>
/**
 * TODO 阶段 03、05、06：补搜索、筛选、新增和列表事件。
 *
 * 现有内容：
 * - 模板结构已经给出。
 * - filteredBooks 目前来自 store 的骨架。
 * - 新增表单还没有提交逻辑。
 */
import { reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'
import AppPanel from '../components/AppPanel.vue'
import BaseInput from '../components/BaseInput.vue'
import BookCard from '../components/BookCard.vue'
import { useBooksStore } from '../stores/books.js'

const booksStore = useBooksStore()
const { filteredBooks, stats } = storeToRefs(booksStore)

const keyword = ref('')
const searchRef = ref(null)
const draft = reactive({ title: '', author: '' })

const filters = [
  { value: 'all', label: '全部' },
  { value: 'reading', label: '在读' },
  { value: 'done', label: '读完' },
  { value: 'wish', label: '想读' },
]

function addBook() {
  // TODO：调用 store.addBook，成功后清空表单。
}

function removeBook(id) {
  // TODO：确认后调用 store.removeBook。
  void id
}

function editBook(id) {
  // TODO：跳到详情页。
  void id
}

function toggleBook(id) {
  // TODO：切换状态。
  void id
}

function focusSearch() {
  // TODO：调用 BaseInput 暴露的方法。
  searchRef.value?.focus?.()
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
            @click="booksStore.setFilter(item.value)"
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
      />
    </div>

    <AppPanel title="新增一本">
      <form class="form form--row" @submit.prevent="addBook">
        <BaseInput v-model="draft.title" label="书名" placeholder="例如：小王子" />
        <BaseInput v-model="draft.author" label="作者" placeholder="可选" />
        <button class="btn btn--primary" type="submit">加入书单</button>
      </form>
    </AppPanel>
  </section>
</template>
