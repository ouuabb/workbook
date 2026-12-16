import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    nickname: '访客',
  },
  getters: {
    greeting: (state) => '你好，' + state.nickname,
  },
  mutations: {
    SET_NICKNAME(state, name) {
      state.nickname = name
    },
  },
})
