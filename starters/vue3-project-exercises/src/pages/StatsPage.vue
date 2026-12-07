<script setup>
/**
 * TODO 阶段 03：补统计页。
 *
 * 需要：
 * - 用 computed 计算评分分布。
 * - 用 watchEffect 更新 document.title。
 * - 卸载时恢复标题。
 */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useBooksStore } from '../stores/books.js'

const booksStore = useBooksStore()
const { stats, books } = storeToRefs(booksStore)

const booksByRating = computed(() => {
  return [1, 2, 3, 4, 5].map((rating) => ({
    rating,
    count: books.value.filter((book) => book.rating === rating).length,
  }))
})

const maxCount = computed(() => Math.max(1, ...booksByRating.value.map((item) => item.count)))
</script>

<template>
  <section class="page">
    <h1>统计</h1>
    <p class="muted">这些数字全部来自 Pinia 状态。</p>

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
  </section>
</template>
