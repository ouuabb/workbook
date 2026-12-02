<template>
  <section class="stage">
    <p class="eyebrow">ROUTER · DETAIL</p>
    <h1>详情 {{ id }}</h1>
    <p>这个 id 来自路由参数，不是组件内部写死的。</p>
    <RouterLink to="/">返回清单</RouterLink>
  </section>
</template>

<script setup>
defineProps({
  id: { type: String, required: true }
})
</script>
