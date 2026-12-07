<script setup>
/**
 * 阶段 03-collections · 集合与请求列表
 *
 * 本文件职责：集合详情：路由参数、添加请求、请求列表。
 * 本阶段目标：用 Pinia 管理集合，完成列表、搜索、创建、删除与集合详情。
 * 关键知识点：Setup Store、getters、actions、storeToRefs、路由参数、作用域插槽
 * 阅读顺序：collections.js → CollectionsView.vue → CollectionDetailView.vue → RequestList.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 *
 */

// TODO 阶段 03：集合详情
//
// 目标：
// 1. 用 toRef 取 props.collectionId。
// 2. 用 computed 从 store 找集合和请求。
// 3. 新建请求后跳到请求详情。
// 4. 用 RequestList 的作用域插槽放操作。
// 5. 删除集合后回列表。
//
// 参考版：starters/vue3-project/src/pages/CollectionDetailView.vue
</script>

<template>
  <div class="page-head">
    <h1>集合详情</h1>
    <p class="lead">练习版：这里需要显示集合和它的请求。</p>
  </div>

  <div class="section">
    <p class="empty">TODO 阶段 03：先用 toRef 拿到 route prop，再显示集合名。</p>
  </div>
</template>
