<script setup>
// TODO：完成本练习
// 1. 从 'vue' 引入 ref
// 2. 在顶层创建 count = ref(0)
// 3. 在顶层实现 increment，让 count.value 加 1
// 注意：不要写 export default、setup() 或 return
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-1.2.1 · script setup</p>
      <h1>script setup 是什么</h1>
      <p class="hint">
        顶层声明自动暴露给模板，不需要手写 <code>setup()</code> 和 <code>return</code>。
      </p>
      <p class="value">count：<strong>{{ count }}</strong></p>
      <button type="button" @click="increment">加 1</button>
    </section>
  </main>
</template>
