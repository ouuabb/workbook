<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-10.1 · 入口与 SFC 构建</p>
      <h1>Vue 2 项目入口与 SFC 构建</h1>
      <p class="hint">
        这是一个单文件组件（SFC）。请补全 <code>src/main.js</code>，让它成为 Vue 2 的入口并挂载本组件。
      </p>
      <p class="value">count：<strong>{{ count }}</strong></p>
      <button type="button" @click="count += 1">加 1</button>
    </section>
  </main>
</template>

<script>
export default {
  name: 'EntrySfcBuildExercise',
  data() {
    return { count: 0 }
  },
}
</script>
