<script setup>
/**
 * 阶段 09-router · 路由与守卫
 *
 * 本文件职责：404 页面：展示当前路径，提供返回入口。
 * 本阶段目标：把动态路由、嵌套路由、懒加载、三类守卫、meta、scroll 和 404 串起来。
 * 关键知识点：动态路由、嵌套路由、beforeEnter、beforeEach、afterEach、scrollBehavior、404
 * 阅读顺序：index.js → NotFoundView.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。
 */

import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <div class="page-head">
    <h1>页面不存在</h1>
    <p class="lead">
      没有找到 <code>{{ route.fullPath }}</code>。
    </p>
    <p class="hint"><RouterLink to="/">回到工作台</RouterLink></p>
  </div>
</template>
