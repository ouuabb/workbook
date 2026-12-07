/**
 * 阶段 06-environments · 环境变量
 *
 * 本文件职责：环境 Store：环境列表、当前环境、变量读写。
 * 本阶段目标：用环境变量替换 URL 里的占位符，理解 Options Store 与可写 computed。
 * 关键知识点：Options Store、getters、可写 computed、跨组件共享
 * 阅读顺序：environments.js → EnvironmentsView.vue
 *
 * 练习版：本文件是骨架。state、activeEnvironment getter 与 3 个 action 的签名保留，
 * 函数体留成 TODO；你要补“切换、写变量、新增环境”，再完成 EnvironmentsView 的可写 computed。
 * 卡住 20 分钟再对照参考版。
 *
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
 *
 * TODO 总览（3 个）：setActive、setVariable、addEnvironment。
 * 这是 Options Store，action 里通过 this 访问 state；不要改成 Setup Store。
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
    // 已给出：找不到 activeId 时回退到 items[0]，保证页面永远拿得到当前环境。
    activeEnvironment(state) {
      return state.items.find((item) => item.id === state.activeId) || state.items[0]
    },
  },
  actions: {
    /**
     * 切换当前环境。
     * @param {string} id 环境 id
     * @returns {void}
     *
     * TODO：先判断 id 是否存在于 this.items（some），存在才写 this.activeId；
     * 不存在的 id 静默忽略，避免 getter 回退掩盖脏数据。
     */
    setActive(id) {
      // TODO：校验 id 存在后更新 activeId
    },

    /**
     * 修改某个环境下的变量（目前练习只用 baseUrl）。
     * @param {string} environmentId 环境 id
     * @param {string} key 变量名，例如 'baseUrl'
     * @param {string} value 变量值
     * @returns {void}
     *
     * TODO：用 this.items.find 找环境；找不到静默 return；
     * 找到后写 environment.variables[key] = value。
     * 不要整体替换 variables，保留其他变量的引用。
     */
    setVariable(environmentId, key, value) {
      // TODO：找到环境后写入变量；环境不存在静默返回
    },

    /**
     * 新增环境并自动选中它。
     * @param {string} [name='新环境'] 环境显示名
     * @returns {object} 新环境对象（{ id, name, variables }）
     *
     * TODO：
     *   1. id 用 uid('env')，variables 初始为 { baseUrl: 'https://jsonplaceholder.typicode.com' }；
     *   2. push 进 this.items；
     *   3. 把 this.activeId 设为新环境 id（页面期望新增后立即切换）；
     *   4. return 新环境对象。
     */
    addEnvironment(name = '新环境') {
      // TODO：创建环境、push、自动选中并返回
    },
  },
})

/*
 * 练习指导 · 阶段 06（本文件是骨架，你要补 3 个 action）
 *
 * 本文件练什么：Options Store 的 state / getters / actions 和“选中项 + 列表”结构。
 *   state：activeId（string）、items（环境数组，每项 { id, name, variables }）。
 *   getter：activeEnvironment（已给出）—— 找不到 activeId 时回退到 items[0]。
 *   actions 契约：
 *     setActive(id) → void（只接受已存在的 id）
 *     setVariable(environmentId, key, value) → void（环境不存在时静默不做）
 *     addEnvironment(name) → 新环境对象，并自动选中它
 *
 * 页面层怎么配合：
 *   const { items, activeId } = storeToRefs(store)   // 两个都是 state
 *   <select v-model="activeId"> 会直接写 store，不必再调 setActive
 *   store.activeEnvironment 是 getter，读 variables.baseUrl 交给 format.interpolate
 *
 * 验收：
 *   - 切换环境下拉后，输入框显示对应 baseUrl；
 *   - 改 baseUrl 后回工作台，{{baseUrl}} 被替换（阶段 02 的 resolvedUrl 完成后）；
 *   - 新增环境自动选中，刷新后仍在（阶段 08 插件生效后）；
 *   - 手动把 activeId 改成不存在的值，activeEnvironment 仍返回第一项；
 *   - 新增环境后 items 长度 +1，新环境排最后且 activeId 指向它。
 *
 * 常见错误：
 *   - 直接改 store.items[0].variables（绕过 action 也能生效，但无法集中校验/持久化）；
 *   - 把 getter 当 state 写（activeEnvironment 是只读派生值）；
 *   - 用 activeId 找不到环境时返回 undefined，页面 .variables 报错；
 *   - addEnvironment 只 push 不更新 activeId，新增后页面看起来“没反应”。
 *
 * 参考版：starters/vue3-project/src/stages/06-environments/environments.js
 * 先按契约补完 3 个函数体，再完成 EnvironmentsView 的可写 computed。
 */
