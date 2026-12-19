// 一个 namespaced 的动态模块：状态和操作都带 counter/ 前缀
export default {
  namespaced: true,
  state: () => ({
    count: 0,
  }),
  getters: {
    double: (state) => state.count * 2,
  },
  mutations: {
    increment(state, payload = 1) {
      state.count += payload
    },
  },
  actions: {
    incrementAsync({ commit }, payload = 1) {
      return new Promise((resolve) => {
        setTimeout(() => {
          commit('increment', payload)
          resolve()
        }, 200)
      })
    },
  },
}
