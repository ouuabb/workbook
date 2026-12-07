<script setup>
/**
 * 统计页。
 *
 * 知识点：
 * - computed 从 store 的 stats 派生展示数据。
 * - watchEffect 自动追踪 document.title 依赖。
 * - onUnmounted 恢复原来的标题。
 */
import { computed, onUnmounted, watchEffect } from 'vue'
import { storeToRefs } from 'pinia'
import { useBooksStore } from '../stores/books.js'

const booksStore = useBooksStore()
const { stats, books } = storeToRefs(booksStore)

const maxCount = computed(() => Math.max(1, ...booksByRating.value.map((item) => item.count)))

const booksByRating = computed(() => {
  return [1, 2, 3, 4, 5].map((rating) => ({
    rating,
    count: books.value.filter((book) => book.rating === rating).length,
  }))
})

const previousTitle = document.title

watchEffect(() => {
  document.title = `统计 ${stats.value.done}/${stats.value.total} · 阅读清单`
})

onUnmounted(() => {
  document.title = previousTitle
})
</script>

<template>
  <section class="page">
    <h1>统计</h1>
    <p class="muted">这些数字全部来自同一份 Pinia 状态。</p>

    <div class="stats-row">
      <div class="stat"><strong>{{ stats.total }}</strong><span>全部</span></div>
      <div class="stat"><strong>{{ stats.done }}</strong><span>读完</span></div>
      <div class="stat"><strong>{{ stats.reading }}</strong><span>在读</span></div>
      <div class="stat"><strong>{{ stats.avgRating }}</strong><span>平均分</span></div>
    </div>

    <section class="section">
      <h2>评分分布</h2>
      <ul class="bars">
        <li v-for="item in booksByRating" :key="item.rating">
          <span>{{ item.rating }} 星</span>
          <span class="bar">
            <span class="bar__fill" :style="{ width: `${(item.count / maxCount) * 100}%` }" />
          </span>
          <span>{{ item.count }} 本</span>
        </li>
      </ul>
    </section>

    <p class="empty" v-if="!stats.total">还没有数据，去书单添加一本。</p>
  </section>
</template>
