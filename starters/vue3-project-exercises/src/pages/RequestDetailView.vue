<script setup>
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
