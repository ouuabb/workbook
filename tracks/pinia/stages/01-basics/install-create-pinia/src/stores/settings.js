import { defineStore } from 'pinia'

// 这个 store 已经写好，用来观察安装 Pinia 后初始 state 的读取
export const useSettingsStore = defineStore('settings', {
  state: () => ({ theme: 'light' }),
  getters: {
    isDark: (state) => state.theme === 'dark',
  },
  actions: {
    toggleTheme() {
      this.theme = this.theme === 'light' ? 'dark' : 'light'
    },
  },
})
