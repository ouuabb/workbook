import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    todos: [
      { id: 1, text: '阅读 getters 文档', done: true },
      { id: 2, text: '完成派生状态练习', done: false },
    ],
  },
  getters: {
    // TODO: total 返回任务总数
    // TODO: completedCount 返回已完成任务数量
    // TODO: remaining 基于 getters.completedCount 返回未完成数量
  },
  mutations: {
    ADD_TODO(state, text) {
      state.todos.push({ id: Date.now(), text, done: false })
    },
    TOGGLE_TODO(state, id) {
      const todo = state.todos.find((item) => item.id === id)
      if (todo) todo.done = !todo.done
    },
  },
})
