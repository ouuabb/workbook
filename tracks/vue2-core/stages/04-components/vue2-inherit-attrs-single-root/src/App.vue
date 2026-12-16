<script>
import SearchPanel from './SearchPanel.vue'

export default {
  name: 'App',
  components: { SearchPanel },
  data() {
    return {
      keyword: ''
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-4.8 · inheritAttrs</p>
      <h1>inheritAttrs 与多根节点限制</h1>
      <p class="hint">Vue 2 组件只有一个根节点。关闭 inheritAttrs 后，透传属性不会自动落在根节点，而由你手动绑定到内部元素。</p>
      <SearchPanel
        id="search-input"
        class="search-input"
        data-testid="search"
        aria-label="搜索关键字"
        placeholder="输入关键字后按回车"
        v-model="keyword"
      />
      <p class="value">关键字：{{ keyword || '（空）' }}</p>
    </section>
  </main>
</template>
