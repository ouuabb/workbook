<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-2.4 · 不可变快照</p>
      <h1>Object.freeze 与不可变快照</h1>
    </header>
    <section class="panel">
      <pre>snapshot：{{ snapshot }}</pre>
      <p>提示：{{ message || '（暂无）' }}</p>
      <button @click="tryMutate">直接改冻结快照（TODO 3）</button>
      <button @click="addCollection">拷贝后追加集合（TODO 4）</button>
    </section>
  </main>
</template>

<script>
// TODO 1：用 Object.freeze 冻结这个空快照常量
const EMPTY_SNAPSHOT = { collections: [], history: [], settings: {} }

export default {
  name: 'App',
  data() {
    return { snapshot: EMPTY_SNAPSHOT, message: '' }
  },
  methods: {
    cloneSnapshot(snapshot) {
      // TODO 2：返回各字段的拷贝（不要改 snapshot 本身）
      return snapshot
    },
    tryMutate() {
      // TODO 3：在 try/catch 里尝试 this.snapshot.settings.theme = 'dark'
    },
    addCollection() {
      // TODO 4：cloneSnapshot 后 push 一项，再整体赋回 this.snapshot
    }
  }
}
</script>
