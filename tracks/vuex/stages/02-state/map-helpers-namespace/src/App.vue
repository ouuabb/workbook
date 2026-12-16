<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUEX-2.2 · 四个辅助函数与命名空间</p>
      <h1>mapState/mapGetters/mapMutations/mapActions 与命名空间写法</h1>
    </header>
    <section class="panel">
      <p>任务列表（mapState）：{{ todos }}</p>
      <p>已完成（mapGetters 对象形式重命名）：{{ done }}</p>
      <p>根 getters 总数（mapGetters 根映射）：{{ totalTodos }}</p>
      <button @click="add">添加任务（mapActions）</button>
      <ul>
        <li v-for="todo in todos || []" :key="todo.id">
          {{ todo.text }} - {{ todo.done ? '已完成' : '未完成' }}
          <button @click="TOGGLE_TODO(todo.id)">切换（mapMutations）</button>
        </li>
      </ul>
    </section>
  </main>
</template>

<script>
import { mapState, mapGetters, mapMutations, mapActions } from 'vuex'

export default {
  name: 'App',
  computed: {
    // TODO: 用 mapState('todos', ['todos']) 映射任务列表
    // TODO: 用 mapGetters('todos', { done: 'doneCount' }) 映射已完成数量
    // TODO: 用 mapGetters(['totalTodos']) 映射根 getter
  },
  methods: {
    // TODO: 用 mapMutations('todos', ['TOGGLE_TODO']) 映射切换任务
    // TODO: 用 mapActions('todos', { add: 'addTodo' }) 映射添加任务
  },
}
</script>

<style scoped>
.page { max-width: 640px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
button { margin-right: 0.5rem; }
</style>
