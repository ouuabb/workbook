import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

const isDev = process.env.NODE_ENV !== 'production'

// TODO: 实现日志插件：返回一个 (store) => void 的插件函数，
// 在函数里用 store.subscribe((mutation) => console.log('[mutation]', mutation.type, mutation.payload))
// 记录每次 mutation，并保存、返回取消订阅的函数（subscribe 的返回值）。
function createLogPlugin() {
  return (store) => {
    // TODO
  }
}

export default new Vuex.Store({
  // TODO: 改成只让开发环境开启严格模式：strict: isDev
  strict: false,
  state: {
    count: 0,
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
        }, 300)
      })
    },
  },
  // TODO: 把 createLogPlugin() 放进 plugins 数组
  plugins: [],
  devtools: isDev,
})
