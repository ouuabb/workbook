import Vue from 'vue'
import Vuex from 'vuex'

// 在创建 store 之前安装 Vuex 插件（Vuex 3 没有 createStore）
Vue.use(Vuex)

// TODO: 补全 Vuex 的四个核心选项：
// 1. state: { count: 0 }
// 2. getters: double(state) 返回 state.count * 2
// 3. mutations: increment(state, payload = 1) 同步累加 count
// 4. actions: incrementAsync({ commit }, payload = 1)，延迟 300ms 后提交 increment
// 通过 export default 导出 new Vuex.Store 的单例。
export default new Vuex.Store({
  state: {
    count: 0,
  },
  getters: {},
  mutations: {},
  actions: {},
})
