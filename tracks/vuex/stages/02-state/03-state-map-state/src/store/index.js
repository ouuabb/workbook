import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    appName: 'Vuex 2.1 练习',
  },
  modules: {
    cart: {
      namespaced: true,
      state: () => ({
        items: ['苹果', '香蕉'],
      }),
      mutations: {
        ADD_ITEM(state, item) {
          state.items.push(item)
        },
      },
    },
  },
})
