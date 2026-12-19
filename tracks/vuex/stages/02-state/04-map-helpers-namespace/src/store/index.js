import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {},
  getters: {
    totalTodos: (state) => state.todos.todos.length,
  },
  modules: {
    todos: {
      namespaced: true,
      state: () => ({
        todos: [
          { id: 1, text: '学习 mapState', done: false },
          { id: 2, text: '学习 createNamespacedHelpers', done: true },
        ],
      }),
      getters: {
        all: (state) => state.todos,
        doneCount: (state) => state.todos.filter((todo) => todo.done).length,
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
      actions: {
        addTodo({ commit }, text) {
          commit('ADD_TODO', text)
        },
      },
    },
  },
})
