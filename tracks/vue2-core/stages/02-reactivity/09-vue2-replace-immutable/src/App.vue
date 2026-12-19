<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-2.2 · 不可变更新</p>
      <h1>整体替换与不可变更新</h1>
    </header>
    <section class="panel">
      <ul>
        <li v-for="item in collections" :key="item.id">{{ item.name }}</li>
      </ul>
      <button @click="renameCollection('c1')">重命名集合 A（TODO 1）</button>
      <pre>draft：{{ draft }}</pre>
      <button @click="addRequestToDraft">往草稿加一条请求（TODO 2）</button>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      collections: [
        { id: 'c1', name: '集合 A' },
        { id: 'c2', name: '集合 B' }
      ],
      draft: { id: 'd1', name: '草稿', requestIds: [] }
    }
  },
  methods: {
    renameCollection(id) {
      window.__lastCollections = this.collections
      // TODO 1：整体替换 this.collections，只改匹配项的 name
    },
    addRequestToDraft() {
      // TODO 2：整体替换 this.draft，requestIds 用 concat 追加 'req-new'
    }
  }
}
</script>
