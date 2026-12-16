<template>
  <section class="panel">
    <h2>集合详情 {{ collectionId }}</h2>
    <p>路由参数 collectionId：<code>{{ collectionId }}</code></p>
    <p>query.tab：<code>{{ tab }}</code></p>
  </section>
</template>

<script>
export default {
  name: 'CollectionDetailView',
  props: ['collectionId'],
  computed: {
    tab() {
      return this.$route.query.tab || '（无）'
    },
  },
}
</script>
