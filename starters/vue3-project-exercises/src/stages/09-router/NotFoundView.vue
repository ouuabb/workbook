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

/*
 * 练习指导 · 阶段 09（404 页，已完成）
 *
 * 本文件练什么：通配路由如何兜底，以及 route.fullPath 与 route.path 的区别。
 *   输入：当前 route（由 ../09-router/index.js 最后一条 '/:pathMatch(.*)*' 匹配）。
 *   输出：把用户实际访问的 fullPath 显示出来 + 回工作台的链接。
 *
 * fullPath vs path：
 *   - path：只含路径，不含 query / hash；
 *   - fullPath：路径 + query + hash，最适合“你访问的地址不存在”这种提示。
 *
 * 验收：
 *   - 访问 /no-such-page → 显示“没有找到 /no-such-page”；
 *   - 访问 /no-such?x=1#y → 提示里包含完整 ?x=1#y；
 *   - 点“回到工作台”回到 /，标签标题变成“请求工作台 · API 调试台”。
 *
 * 常见错误：
 *   - 把通配路由放在路由表中间，正常路径被它先吃掉；
 *   - 用 route.path 显示，用户看不到自己带的 query；
 *   - 404 页里再写导航外壳，和外层 App.vue 重复。
 *
 * 参考版：starters/vue3-project/src/stages/09-router/NotFoundView.vue
 */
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
