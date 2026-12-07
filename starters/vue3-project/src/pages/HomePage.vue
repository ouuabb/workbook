<script setup>
/**
 * 首页。
 *
 * 页面只组合已有状态，不复制 store 里的业务规则。
 */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterLink } from 'vue-router'
import ClockBadge from '../components/ClockBadge.vue'
import { useBooksStore } from '../stores/books.js'
import { useSessionStore } from '../stores/session.js'

const session = useSessionStore()
const booksStore = useBooksStore()

// storeToRefs 只解构 state 和 getter，不丢响应性。
const { stats, recentBooks } = storeToRefs(booksStore)

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 11) return '早上好'
  if (hour < 18) return '下午好'
  return '晚上好'
})
</script>

<template>
  <section class="page">
    <h1>{{ greeting }}，{{ session.displayName }}</h1>
    <p class="muted">今天可以从一本小书开始。当前时间：<ClockBadge /></p>

    <div class="stats-row">
      <div class="stat">
        <strong>{{ stats.total }}</strong>
        <span>全部</span>
      </div>
      <div class="stat">
        <strong>{{ stats.done }}</strong>
        <span>读完</span>
      </div>
      <div class="stat">
        <strong>{{ stats.reading }}</strong>
        <span>在读</span>
      </div>
      <div class="stat">
        <strong>{{ stats.avgRating }}</strong>
        <span>平均分</span>
      </div>
    </div>

    <section class="section">
      <div class="section__head">
        <h2>最近更新</h2>
        <RouterLink class="text-link" to="/books">全部书单 →</RouterLink>
      </div>

      <p v-if="!recentBooks.length" class="empty">还没有书目。</p>

      <ul v-else class="plain-list">
        <li v-for="book in recentBooks" :key="book.id">
          <RouterLink :to="{ name: 'book-detail', params: { id: book.id } }">{{ book.title }}</RouterLink>
          <span class="muted">{{ book.author }} · {{ book.status }}</span>
        </li>
      </ul>
    </section>

    <section class="section">
      <h2>下一步</h2>
      <ul class="plain-list">
        <li><RouterLink to="/books">书单：搜索、筛选、新增和删除</RouterLink></li>
        <li><RouterLink to="/stats">统计：查看完成率和评分分布</RouterLink></li>
        <li><RouterLink to="/settings">设置：修改名字和显示密度</RouterLink></li>
      </ul>
    </section>
  </section>
</template>
