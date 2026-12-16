import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

// 根 store 不静态注册 counter 模块，由组件按需动态注册
export default new Vuex.Store({
  state: {
    message: '根模块',
  },
})
