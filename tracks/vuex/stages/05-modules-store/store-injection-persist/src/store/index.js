import Vue from 'vue'
import Vuex from 'vuex'
import { createPersistPlugin } from './plugins/persist'

Vue.use(Vuex)

const STORAGE_KEY = 'vuex-lab:theme'
const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null

// 单例 store：main.js 注入根实例，组件外也可以直接 import 这个文件使用
export default new Vuex.Store({
  state: {
    theme: saved === 'dark' ? 'dark' : 'light',
  },
  mutations: {
    SET_THEME(state, theme) {
      state.theme = theme
    },
  },
  plugins: [createPersistPlugin(STORAGE_KEY)],
})
