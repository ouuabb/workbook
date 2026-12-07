<script setup>
/**
 * 阶段 06-environments · 环境变量
 *
 * 本文件职责：环境页：环境切换、变量编辑、可写 computed。
 * 本阶段目标：用环境变量替换 URL 里的占位符，理解 Options Store 与可写 computed。
 * 关键知识点：Options Store、getters、可写 computed、跨组件共享
 * 阅读顺序：environments.js → EnvironmentsView.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。
 */

// TODO 阶段 06：环境变量
//
// 目标：
// 1. 用 storeToRefs 取 environments 和 activeId。
// 2. 用 computed 找当前环境。
// 3. 用可写 computed 把 baseUrl 输入接到 setVariable。
// 4. 添加环境后自动切换。
//
// 参考版：starters/vue3-project/src/pages/EnvironmentsView.vue
</script>

<template>
  <div class="page-head">
    <h1>环境变量</h1>
    <p class="lead">练习版：这里要练习 storeToRefs 和可写 computed。</p>
  </div>

  <div class="section">
    <p class="empty">TODO 阶段 06：先显示环境下拉框和 baseUrl 输入。</p>
  </div>
</template>
