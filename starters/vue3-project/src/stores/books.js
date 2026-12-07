import { computed, ref, toRef } from 'vue'
import { defineStore } from 'pinia'
import { useSessionStore } from './session.js'

/**
 * 书单数据。
 *
 * 这是 Setup Store：用 ref、computed 和普通函数描述状态与行为。
 * 页面只提交“发生了什么”，不直接修改 books 数组。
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

  // ref 适合保存会被整体替换的值。这里是一个数组。
  const books = ref(seedBooks.map((book) => ({ ...book })))

  // reactive 更适合一组固定字段，但这里用 ref 便于整体筛选。
  const filter = ref('all')
  const keyword = ref('')

  // computed 的返回值缓存到依赖变化为止。
  const filteredBooks = computed(() => {
    const text = keyword.value.trim().toLowerCase()

    return books.value
      .filter((book) => filter.value === 'all' || book.status === filter.value)
      .filter((book) => {
        if (!text) return true
        return [book.title, book.author, ...book.tags].join(' ').toLowerCase().includes(text)
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  })

  const stats = computed(() => {
    const total = books.value.length
    const done = books.value.filter((book) => book.status === 'done').length
    const reading = books.value.filter((book) => book.status === 'reading').length
    const wish = books.value.filter((book) => book.status === 'wish').length
    const rated = books.value.filter((book) => book.rating > 0)
    const avgRating = rated.length
      ? (rated.reduce((sum, book) => sum + book.rating, 0) / rated.length).toFixed(1)
      : '0.0'

    return { total, done, reading, wish, avgRating }
  })

  const recentBooks = computed(() => books.value.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3))

  // toRef 可以把一个 getter 或响应式属性单独取出来，
  // 这里演示用函数形式取 books 的长度。
  const total = toRef(() => books.value.length)

  function findBook(id) {
    return books.value.find((book) => book.id === id)
  }

  function addBook(input) {
    const title = input.title?.trim()
    if (!title) return null

    const now = new Date().toISOString().slice(0, 10)
    const book = {
      id: `b-${Date.now()}`,
      title,
      author: input.author?.trim() || '未署名',
      status: input.status || 'wish',
      rating: Number(input.rating) || 0,
      tags: Array.isArray(input.tags) ? input.tags : [],
      owner: session.displayName,
      createdAt: now,
      updatedAt: now,
    }

    books.value.unshift(book)
    return book
  }

  function updateBook(id, patch) {
    const book = findBook(id)
    if (!book) return false

    // 只允许更新页面需要的字段，避免调用方覆盖 id。
    const allowed = ['title', 'author', 'status', 'rating', 'tags']
    for (const key of allowed) {
      if (key in patch) book[key] = patch[key]
    }
    book.updatedAt = new Date().toISOString().slice(0, 10)
    return true
  }

  function removeBook(id) {
    const index = books.value.findIndex((book) => book.id === id)
    if (index === -1) return false
    books.value.splice(index, 1)
    return true
  }

  function toggleStatus(id) {
    const book = findBook(id)
    if (!book) return false

    const order = ['wish', 'reading', 'done']
    const index = order.indexOf(book.status)
    book.status = order[(index + 1) % order.length]
    book.updatedAt = new Date().toISOString().slice(0, 10)
    return true
  }

  function setFilter(value) {
    filter.value = value
  }

  function setKeyword(value) {
    keyword.value = value
  }

  function resetDemo() {
    books.value = seedBooks.map((book) => ({ ...book }))
    filter.value = 'all'
    keyword.value = ''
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
