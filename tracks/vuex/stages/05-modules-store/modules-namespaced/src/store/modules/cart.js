// TODO: 把 namespaced 改为 true，使 getters/mutations/actions 都带 cart/ 前缀
export default {
  namespaced: false,
  state: () => ({
    items: [],
  }),
  getters: {
    count: (state) => state.items.length,
  },
  mutations: {
    ADD_ITEM(state, name) {
      state.items.push(name)
    },
  },
  actions: {
    addItem({ commit }, name) {
      commit('ADD_ITEM', name)
      return name
    },
  },
}
