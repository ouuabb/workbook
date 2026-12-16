<template>
  <section class="panel">
    <h2>资料页</h2>
    <p>props 收到的 id：<code>{{ id === undefined ? '（未传入）' : id }}</code></p>
  </section>
</template>

<script>
export default {
  name: 'ProfileView',
  props: ['id'],
}
</script>
