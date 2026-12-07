<script setup>
// TODO 阶段 03：集合列表
//
// 目标：
// 1. 用 storeToRefs 从 collections store 取集合和数量。
// 2. 用 query 参数 q 保存搜索词，刷新后不丢。
// 3. 用 watch 双向同步输入框和地址栏。
// 4. 用 computed 过滤集合。
// 5. 创建集合、删除集合，删除后更新列表。
// 6. 点击集合进入 /collections/:collectionId。
//
// 参考版：starters/vue3-project/src/pages/CollectionsView.vue
</script>

<template>
  <div class="page-head">
    <h1>集合</h1>
    <p class="lead">练习版：搜索、创建、删除、进入详情都还没有实现。</p>
  </div>

  <div class="section">
    <p class="empty">TODO 阶段 03：先让集合列表显示出来。</p>
    <p class="hint">数据在 <code>src/stores/collections.js</code>，可以先读它的 getter 和 action。</p>
  </div>
</template>
