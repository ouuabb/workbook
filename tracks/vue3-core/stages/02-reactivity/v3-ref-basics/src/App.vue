<script setup>
// TODO：完成本练习
// 1. 从 'vue' 引入 ref
// 2. 创建 count = ref(0)
// 3. 实现 increment：count.value += 1
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.1.1 · ref</p>
      <h1>ref 是什么</h1>
      <p class="hint">
        <code>ref</code> 把值装进带 <code>.value</code> 的响应式盒子。
      </p>
      <p class="value">count：<strong>{{ count }}</strong></p>
      <button type="button" @click="increment">加 1</button>
    </section>
  </main>
</template>
