<template>
  <section class="panel">
    <h2>请求详情</h2>
    <p>collectionId：<code>{{ show(collectionId) }}</code></p>
    <p>requestId：<code>{{ show(requestId) }}</code></p>
    <p>from：<code>{{ show(from) }}</code></p>
  </section>
</template>

<script>
export default {
  name: 'RequestDetailView',
  props: ['collectionId', 'requestId', 'from'],
  methods: {
    show(value) {
      return value === undefined ? '（未传入）' : String(value) + '（' + typeof value + '）'
    },
  },
}
</script>
