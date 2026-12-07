<script setup>
/**
 * 阶段 09-router · 路由与守卫
 *
 * 【本文件在教什么】
 * 404 页面本身不复杂，它教的是“为什么未知路径会落到这里”：
 * 路由表最后一条通配路由 `/:pathMatch(.*)*` 接住所有没被前面规则匹配的地址，
 * 然后把本组件渲染进 App.vue 的 <RouterView />。
 *
 * 【API 最小用法】
 *   const route = useRoute()   // 读当前路由信息：route.path / route.fullPath / route.params / route.query / route.meta
 *   <RouterLink to="/">回到工作台</RouterLink>
 *   - route.path：只有路径，如 /settings/general
 *   - route.fullPath：路径 + query + hash，如 /settings/general?x=1#top（本页展示的就是它）
 *   - 想“跳转”而不是“读”，要用 useRouter()；本页不需要跳转，所以没引 useRouter。
 *
 * 【在本项目的数据流】
 *   用户输入不存在的地址（或点了一个拼错的链接）
 *     → createWebHistory 发现没有静态文件，回退给路由
 *     → 路由表逐条匹配，全部失败，命中最后一条通配路由
 *     → beforeEach 里那条“只校验 request-detail”的逻辑不触发（to.name 是 not-found）
 *     → afterEach 把 document.title 设成 meta.title（本路由的 title 是「页面不存在」）
 *     → 本组件渲染，显示 route.fullPath 和返回入口。
 *   顺带一个设计点：这是“客户端 404”，HTTP 状态码仍是 200，真正的 404 需要服务端配合。
 *
 * 【常见错误】
 *   - 通配路由写在路由表中间：它会把后面的路由全部吃掉，后面的页面永远匹配不到。
 *   - 用 route.path 展示地址：会丢掉 query，用户看不出自己查询串哪写错了，所以这里用 fullPath。
 *   - 在 404 页里直接用 `$route`：模板里能跑，但 script setup 中更推荐 useRoute()，类型和可读性都更好。
 *   - 以为 404 页能“自动”出现：忘了加 catch-all 路由的话，未知路径会渲染成空白，控制台只有警告。
 *
 * 【阅读顺序】
 *   index.js（先看最后一条通配路由怎么写的）→ 本文件（接住之后显示什么）
 *   → 09-router/README.md 的「逐文件导读」→ 回 index.js 看 beforeEach / afterEach。
 *
 * 【对应 zx 笔记】
 *   - [Vue Router 官方文档（中文）](https://router.vuejs.org/zh/)
 *   - 动态匹配与通配：https://router.vuejs.org/zh/guide/essentials/dynamic-matching.html
 *   - 本阶段其余路由守卫笔记见 09-router/README.md
 */

import { useRoute } from 'vue-router'

// useRoute 返回当前路由的响应式对象：地址一变（同组件复用），模板里的 fullPath 会自动更新。
const route = useRoute()
</script>

<template>
  <div class="page-head">
    <h1>页面不存在</h1>
    <p class="lead">
      <!-- fullPath 带 query：用户能看到自己拼错的完整地址，比只显示 path 更好排查。 -->
      没有找到 <code>{{ route.fullPath }}</code>。
    </p>
    <p class="hint"><RouterLink to="/">回到工作台</RouterLink></p>
  </div>
</template>
