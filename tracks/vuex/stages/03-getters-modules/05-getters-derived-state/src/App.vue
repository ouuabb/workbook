<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUEX-3.1 · getters 与派生状态</p>
      <h1>getters 与派生状态</h1>
    </header>
    <section class="panel">
      <p>total（总数）：{{ total }}</p>
      <p>completedCount（已完成）：{{ completedCount }}</p>
      <p>remaining（未完成，依赖 completedCount）：{{ remaining }}</p>
      <button @click="add">添加未完成任务</button>
      <ul>
        <li v-for="todo in todos" :key="todo.id">
          {{ todo.text }} - {{ todo.done ? '已完成' : '未完成' }}
          <button @click="TOGGLE_TODO(todo.id)">切换</button>
        </li>
      </ul>
    </section>
  </main>
</template>

<script>
import { mapState, mapGetters, mapMutations } from 'vuex'

export default {
  name: 'App',
  computed: {
    ...mapState(['todos']),
    ...mapGetters(['total', 'completedCount', 'remaining']),
  },
  methods: {
    ...mapMutations(['ADD_TODO', 'TOGGLE_TODO']),
    add() {
      this.ADD_TODO('新任务')
    },
  },
}
</script>

<style scoped>
.page { max-width: 640px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
button { margin-right: 0.5rem; }
</style>
