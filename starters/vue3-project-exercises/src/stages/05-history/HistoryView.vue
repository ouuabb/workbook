<script setup>
/**
 * 阶段 05-history · 请求历史
 *
 * 本文件职责：历史页：query 方法筛选、重放、清空。
 * 本阶段目标：记录最近请求，支持按方法筛选、重放和清空。
 * 关键知识点：Setup Store、数组上限、query 同步、编程式导航
 * 阅读顺序：history.js → HistoryView.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 * - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 *
 */

/*
 * 知识卡片（会重复出现）
 *
 * computed 用来派生“过滤后的列表”，不要在模板里写复杂过滤。
 * 数组筛选依赖 entries 和 method；这两个值变了，computed 才重新计算。
 * 清空历史是 action 的职责，不是页面临时改数组。
 */

// TODO 阶段 05：历史
//
// 目标：
// 1. 用 storeToRefs 取 history.entries。
// 2. 用 query 参数 method 过滤。
// 3. watch 双向同步筛选条件。
// 4. 点“重放”跳到首页并带 replay id。
// 5. 清空历史要确认。
//
// 参考版：starters/vue3-project/src/pages/HistoryView.vue
</script>

<template>
  <div class="page-head">
    <h1>历史</h1>
    <p class="lead">练习版：先显示历史列表，再做方法筛选和重放。</p>
  </div>

  <div class="section">
    <p class="empty">TODO 阶段 05：为什么 query 要作为筛选条件的唯一来源？</p>
  </div>
</template>
