<script setup>
/**
 * 阶段 04-detail · 请求详情与离开确认
 *
 * 本文件职责：请求详情：从路由取 id，编辑草稿，保存或删除；离开时确认未保存。
 * 本阶段目标：编辑已有请求，并处理“有未保存修改时离开”的组件内守卫。
 * 关键知识点：toRef 路由参数、reactive 草稿、watch、onBeforeRouteLeave、props / emits
 * 阅读顺序：RequestDetailView.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 * - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 *
 */

/*
 * 知识卡片（会重复出现）
 *
 * toRef 把 props 的一个属性转成 ref，同时保持连接。
 * watch 适合“路由参数变了，重新复制草稿”这种副作用。
 * 编辑草稿和持久化数据分开：用户改草稿，点保存才写回 store。
 * onBeforeRouteLeave 返回 false 会取消导航。
 */

// TODO 阶段 04：编辑请求
//
// 目标：
// 1. 用 toRef 取 collectionId 和 requestId。
// 2. 用 reactive 建编辑草稿，watch 路由参数变化后重新载入。
// 3. 修改任何字段时标记 dirty。
// 4. 保存调用 updateRequest，删除调用 removeRequest。
// 5. 用 onBeforeRouteLeave 在 dirty 时 confirm。
// 6. 用 AppInput、KeyValueEditor 复用表单。
//
// 参考版：starters/vue3-project/src/pages/RequestDetailView.vue
</script>

<template>
  <div class="page-head">
    <h1>编辑请求</h1>
    <p class="lead">练习版：先实现“按 id 找到请求并显示”，再加保存和离开守卫。</p>
  </div>

  <div class="section">
    <p class="empty">TODO 阶段 04：toRef、watch 重载、dirty、onBeforeRouteLeave。</p>
  </div>
</template>
