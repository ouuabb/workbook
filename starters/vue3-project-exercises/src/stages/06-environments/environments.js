/**
 * 阶段 06-environments · 环境变量
 *
 * 本文件职责：环境 Store：环境列表、当前环境、变量读写。
 * 本阶段目标：用环境变量替换 URL 里的占位符，理解 Options Store 与可写 computed。
 * 关键知识点：Options Store、getters、可写 computed、跨组件共享
 * 阅读顺序：environments.js → EnvironmentsView.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 *
 */

import { defineStore } from 'pinia'
import { uid } from '../02-workbench/format.js'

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
