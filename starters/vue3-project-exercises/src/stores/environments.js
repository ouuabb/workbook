import { defineStore } from 'pinia'
import { uid } from '../utils/format'

/**
 * Options Store：环境数据是一个“对象列表 + 当前选中项”。
 * 页面只关心 activeEnvironment，发送请求时再把 variables 交给插值函数。
 */
export const useEnvironmentsStore = defineStore('environments', {
  state: () => ({
    activeId: 'jsonplaceholder',
    items: [
      {
        id: 'jsonplaceholder',
        name: 'JSONPlaceholder',
        variables: {
          baseUrl: 'https://jsonplaceholder.typicode.com',
        },
      },
    ],
  }),
  getters: {
    activeEnvironment(state) {
      return state.items.find((item) => item.id === state.activeId) || state.items[0]
    },
  },
  actions: {
    setActive(id) {
      if (this.items.some((item) => item.id === id)) this.activeId = id
    },
    setVariable(environmentId, key, value) {
      const environment = this.items.find((item) => item.id === environmentId)
      if (environment) environment.variables[key] = value
    },
    addEnvironment(name = '新环境') {
      const environment = {
        id: uid('env'),
        name,
        variables: { baseUrl: 'https://jsonplaceholder.typicode.com' },
      }
      this.items.push(environment)
      this.activeId = environment.id
      return environment
    },
  },
})
