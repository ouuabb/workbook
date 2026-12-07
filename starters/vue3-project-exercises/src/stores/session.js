import { defineStore } from 'pinia'

/**
 * 阅读者信息。
 *
 * 这是一个 Options Store，适合字段少、以同步修改为主的状态。
 * 路由守卫读取 hasName；没有名字时，所有业务页面都会回到欢迎页。
 */
export const useSessionStore = defineStore('session', {
  state: () => ({
    name: '',
    ready: false,
  }),

  getters: {
    // getter 的第二个参数可以访问其他 getter，但这里只需 state。
    hasName: (state) => state.name.trim().length > 0,
    displayName: (state) => state.name.trim() || '未署名读者',
  },

  actions: {
    /**
     * 保存名字。
     * 返回 false 表示输入不合法，页面可以据此显示提示。
     */
    setName(name) {
      const value = String(name ?? '').trim()

      if (!value) {
        return false
      }

      this.name = value
      this.ready = true
      return true
    },

    clear() {
      // $reset 是 Options Store 自带的动作。
      this.$reset()
    },
  },
})
