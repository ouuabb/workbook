<template>
  <div class="app-shell">
    <header class="app-header">
      <strong>Vue 2 · 单点练习</strong>
      <span>改 playground，跑通，再复写。</span>
    </header>
    <main class="app-main">
      <!-- 每节代码都可以替换 Playground；需要多文件时按课程标题新建。 -->
      <RouterView />
    </main>
  </div>
</template>

<script>
export default {
  name: 'App'
}
</script>
