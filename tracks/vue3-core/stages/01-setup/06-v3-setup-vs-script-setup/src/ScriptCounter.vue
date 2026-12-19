<script setup>
// TODO：从 'vue' 引入 ref
// 1. 在顶层创建 count = ref(0)
// 2. 在顶层实现 increment，让 count.value 加 1
// 3. 不要写 return 或 export default
</script>

<template>
  <section class="panel">
    <p class="eyebrow">script setup</p>
    <p class="value">count：<strong>{{ count }}</strong></p>
    <button type="button" @click="increment">加 1</button>
  </section>
</template>
