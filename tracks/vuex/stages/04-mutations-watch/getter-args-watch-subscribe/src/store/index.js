import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    items: [
      { id: 1, name: '苹果' },
    ],
  },
  getters: {
    // TODO: 实现返回函数的 getter byId：(state) => (id) => state.items.find((item) => item.id === id) || null
    // 注意 getter 内不要修改 state
  },
  mutations: {
    ADD_ITEM(state, item) {
      state.items.push(item)
    },
  },
  actions: {
    addItem({ commit }, name) {
      const item = { id: Date.now(), name }
      commit('ADD_ITEM', item)
      return item
    },
  },
})
