import { computed, ref, toRef } from 'vue'
import { defineStore } from 'pinia'
import { useSessionStore } from './session.js'

/**
 * TODO 阶段 02、03、09：补完书单 store。
 *
 * 现有内容只是骨架：
 * - books 有初始数据。
 * - filteredBooks 暂时不过滤。
 * - stats 暂时都是 0。
 * - 增删改动作需要你实现。
 */
const seedBooks = [
  {
    id: 'b-1',
    title: '设计中的设计',
    author: '原研哉',
    status: 'reading',
    rating: 4,
    tags: ['设计', '随笔'],
    owner: '演示数据',
    createdAt: '2026-01-05',
    updatedAt: '2026-01-06',
  },
  {
    id: 'b-2',
    title: '深度工作',
    author: '卡尔·纽波特',
    status: 'done',
    rating: 5,
    tags: ['方法'],
    owner: '演示数据',
    createdAt: '2026-01-02',
    updatedAt: '2026-01-04',
  },
  {
    id: 'b-3',
    title: '代码整洁之道',
    author: 'Robert C. Martin',
    status: 'wish',
    rating: 0,
    tags: ['工程'],
    owner: '演示数据',
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
  },
]

export const useBooksStore = defineStore('books', () => {
  const session = useSessionStore()
  const books = ref(seedBooks.map((book) => ({ ...book })))
  const filter = ref('all')
  const keyword = ref('')

  const filteredBooks = computed(() => {
    // TODO：按 filter 和 keyword 过滤，并按 updatedAt 倒序。
    return books.value
  })

  const stats = computed(() => {
    // TODO：计算 total、done、reading、wish、avgRating。
    return { total: 0, done: 0, reading: 0, wish: 0, avgRating: '0.0' }
  })

  const recentBooks = computed(() => books.value.slice(0, 3))
  const total = toRef(() => books.value.length)

  function findBook(id) {
    return books.value.find((book) => book.id === id)
  }

  function addBook(input) {
    // TODO：校验书名，生成 id，补充 owner 和日期，unshift 到 books。
    void input
    void session
    return null
  }

  function updateBook(id, patch) {
    // TODO：只更新允许字段，刷新 updatedAt。
    void id
    void patch
    return false
  }

  function removeBook(id) {
    // TODO：按 id 删除。
    void id
    return false
  }

  function toggleStatus(id) {
    // TODO：wish → reading → done → wish。
    void id
    return false
  }

  function setFilter(value) {
    filter.value = value
  }

  function setKeyword(value) {
    keyword.value = value
  }

  function resetDemo() {
    books.value = seedBooks.map((book) => ({ ...book }))
  }

  return {
    books,
    filter,
    keyword,
    filteredBooks,
    stats,
    recentBooks,
    total,
    findBook,
    addBook,
    updateBook,
    removeBook,
    toggleStatus,
    setFilter,
    setKeyword,
    resetDemo,
  }
})
