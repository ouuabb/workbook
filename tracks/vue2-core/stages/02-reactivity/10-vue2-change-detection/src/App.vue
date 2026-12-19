<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-2.3 · 变更检测</p>
      <h1>数组与对象的变更检测</h1>
    </header>
    <section class="panel">
      <ul>
        <li v-for="(item, index) in items" :key="item.id">
          {{ index + 1 }}. {{ item.label }}
          <button @click="removeById(item.id)">删除</button>
          <button @click="setActive(item.id)">{{ activeById[item.id] ? '已激活' : '标记已激活' }}</button>
        </li>
      </ul>
      <p>激活列表：{{ activeIds.length ? activeIds.join(', ') : '（无）' }}</p>
      <button @click="appendItem">追加一项（TODO 4）</button>
      <button @click="clearActive">清空激活（TODO 3）</button>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      items: [
        { id: 'r1', label: '请求一' },
        { id: 'r2', label: '请求二' }
      ],
      activeById: {}
    }
  },
  computed: {
    activeIds() {
      return Object.keys(this.activeById)
    }
  },
  methods: {
    removeById(id) {
      // TODO 1：findIndex + splice
    },
    setActive(id) {
      // TODO 2：this.$set(this.activeById, id, true)
    },
    clearActive() {
      // TODO 3：用 this.$delete 清空 activeById
    },
    appendItem() {
      // TODO 4：用 this.items.push(...) 追加一项
    }
  }
}
</script>
