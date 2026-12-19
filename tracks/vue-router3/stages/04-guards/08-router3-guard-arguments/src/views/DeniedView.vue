<template>
  <section class="panel">
    <h2>已重定向到拒绝页</h2>
    <p>来源：<code>{{ $route.query.from || '（无）' }}</code></p>
  </section>
</template>

<script>
export default {
  name: 'DeniedView',
}
</script>
