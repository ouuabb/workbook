import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    count: 0,
  },
  mutations: {
    // TODO: increment(state, payload = 1) 同步把 payload 累加到 state.count
    increment(state, payload = 1) {
      // TODO
    },
  },
  actions: {
    // TODO: incrementAsync({ commit }, payload = 1) 返回 Promise，延迟 300ms 后 commit('increment', payload)
    incrementAsync({ commit }, payload = 1) {
      // TODO
    },
  },
})
