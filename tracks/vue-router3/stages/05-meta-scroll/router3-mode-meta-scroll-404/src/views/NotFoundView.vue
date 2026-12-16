<template>
  <section class="panel">
    <h2>404</h2>
    <p>没有匹配到这个地址：<code>{{ $route.fullPath }}</code></p>
    <p v-if="$route.query.from">来源地址：<code>{{ $route.query.from }}</code></p>
    <router-link to="/">回首页</router-link>
  </section>
</template>

<script>
export default {
  name: 'NotFoundView',
}
</script>
