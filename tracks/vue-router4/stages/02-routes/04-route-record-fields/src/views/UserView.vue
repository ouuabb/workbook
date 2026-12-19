<script setup>
// 路由开启 props: true 后，这里可以直接通过 props 接收 id
const props = defineProps({ id: { type: String, default: '（未通过 props 传入）' } })
</script>

<template>
  <section>
    <h2>UserView</h2>
    <p>props.id：<code>{{ props.id }}</code></p>
  </section>
</template>
