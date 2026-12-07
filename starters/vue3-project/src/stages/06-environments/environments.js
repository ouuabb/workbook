/**
 * 阶段 06-environments · 环境变量
 *
 * 【本文件在教什么】
 * 1. Options Store 的完整形状：state 是“返回对象的函数”，getters 像组件的 computed，actions 像 methods，
 *    action 里的 `this` 就是这个 store 实例（所以能 this.items.push）。
 * 2. 与 03/05 的 Setup Store 对照：同样的能力，两种写法。
 *    Setup Store 用 ref/computed/function 组合；Options Store 用对象分栏，结构更像 Vue 2 的选项式写法。
 * 3. “选中项 + 列表”的经典建模：只存 activeId（字符串），不存 activeEnvironment（对象），
 *    因为存对象会出现“列表里改了一份、当前项还是旧的那份”的双份数据问题。当前环境是算出来的，不是存出来的。
 *
 * 【API 最小用法】
 *   export const useXxxStore = defineStore('xxx', {
 *     state: () => ({ count: 0 }),                     // 必须是函数：每次创建实例都返回一份新对象
 *     getters: { double: (state) => state.count * 2 }, // 第一个参数是 state；需要别的 getter 时用 this
 *     actions: { inc() { this.count++ } },             // this 指向 store，可直接改 state、调别的 action
 *   })
 *   页面里：
 *   const store = useXxxStore()
 *   store.count            // 读 state
 *   store.double           // 读 getter（是值，不是函数调用）
 *   store.inc()            // 调 action
 *
 * 【在本项目的数据流】
 *   本 store 是“所有请求 URL 的变量源”：
 *   - 用户在环境页切换环境 → v-model 写 activeId（页面用的是 storeToRefs 出来的 ref）
 *   - 用户在环境页改 baseUrl → 可写 computed 的 setter → store.setVariable() → items[i].variables.baseUrl
 *   - 工作台 HomeView 取出 `activeEnvironment.variables`（页面上叫 variables）
 *     → 传给 format.js 的 interpolate()，把 `{{baseUrl}}` 替换成真实域名
 *     → 替换后的地址才拿去 fetch
 *   所以“环境”不参与网络请求，它只负责提供字符串。改环境后工作台的“实际请求”提示会立刻变，
 *   因为 HomeView 的 resolvedUrl 是 computed，依赖了 variables。
 *
 * 【常见错误】
 *   1. `state: { activeId: '' }`：state 必须是函数。否则所有 store 实例共用同一个对象，
 *      一个页面改环境，另一个标签页/另一个实例也跟着变（而且热更新时状态会串）。
 *   2. 在 getter 里写 `this.activeId`：Options Store 的 getter 第一个参数是 state，用 this 也能拿到 store，
 *      但箭头函数写法下 this 不是 store；本项目用第一个参数 state，最稳。
 *   3. 在 getter 里改 state（`state.items.push(...)`）：getter 应该只读；改数据是 action 的职责。
 *   4. `const { setVariable } = store`：action 被解构后 this 丢失；要么 `store.setVariable(...)`，
 *      要么用 `storeToRefs` + `action(...)` 的正确写法（本项目统一从 store 取）。
 *   5. 把整个 environment 对象复制到页面 data 里再编辑：页面和 store 各一份，保存时不知道以谁为准。
 *      正确做法是“页面只持有可写 computed / 单向提交”。
 *   6. 以为 setVariable 会自动新增 key：`environment.variables[key] = value` 对不存在的 key 也能赋值，
 *      但 Vue 3 的响应式基于 Proxy，新增属性同样是响应式的（Vue 2 才需要 $set）。
 *   7. 删掉 activeId 指向的环境后不处理：getter 里 `|| state.items[0]` 是兜底，避免 activeEnvironment 变 undefined。
 *
 * 【阅读顺序】
 *   先读 02-workbench/format.js 的 interpolate（变量最终用在哪）
 *   → 本文件（环境怎么存）→ EnvironmentsView.vue（怎么改、可写 computed 怎么写）
 *   → 02-workbench/HomeView.vue 的 variables / resolvedUrl（消费端）
 *   → 05-history/history.js 对照 Setup Store 写法。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 *   - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 *   - [Pinia 官方文档：State](https://pinia.vuejs.org/core-concepts/state.html)
 */

import { defineStore } from 'pinia'
import { uid } from '../02-workbench/format.js'

/**
 * Options Store：环境数据是一个“对象列表 + 当前选中项”。
 * 页面只关心 activeEnvironment，发送请求时再把 variables 交给插值函数。
 */
export const useEnvironmentsStore = defineStore('environments', {
  // state 必须是函数：Pinia 每次创建 store 实例时调用它，保证每个实例拿到独立对象。
  // 直接写对象字面量会让所有实例共享同一份数据，这是 Options Store 最常见的错误。
  state: () => ({
    // 只存 id，不存对象：当前环境是“派生”出来的，避免两份数据不同步。
    activeId: 'jsonplaceholder',
    // 内置一个环境，开箱即用；用户新增的环境会 push 到这个数组。
    // variables 是一个普通对象，key 就是 URL 里的占位符名（如 baseUrl）。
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
    // getter 相当于 store 的 computed：依赖 items / activeId，二者变了才重新计算。
    // 参数 state 是当前 store 的 state（不是 store 本身），所以这里用 state.items 而不是 this.items。
    // `|| state.items[0]` 是兜底：activeId 指向一个已被删除/不存在的环境时，退回到第一个环境。
    activeEnvironment(state) {
      return state.items.find((item) => item.id === state.activeId) || state.items[0]
    },
  },
  actions: {
    // action 里用 this 访问 state/其它 action；与 getter 不同，这里的 this 就是 store 实例。
    setActive(id) {
      // 先校验 id 是否存在再切换：防止地址栏/恢复的旧数据把 activeId 指到一个不存在的环境。
      if (this.items.some((item) => item.id === id)) this.activeId = id
    },
    setVariable(environmentId, key, value) {
      const environment = this.items.find((item) => item.id === environmentId)
      // 对嵌套对象直接赋值即可；Pinia 内部用 reactive/Proxy，新增 key、改嵌套字段都能被追踪。
      if (environment) environment.variables[key] = value
    },
    addEnvironment(name = '新环境') {
      const environment = {
        // uid('env') 生成稳定且可读的 id；页面用它作 v-for 的 key。
        id: uid('env'),
        name,
        // 新环境默认沿用 JSONPlaceholder 的地址，用户改成自己的即可。
        variables: { baseUrl: 'https://jsonplaceholder.typicode.com' },
      }
      this.items.push(environment)
      // 新增后自动切过去：用户下一步大概率就是要编辑它。
      this.activeId = environment.id
      // 返回新对象，调用方（环境页）可以拿它的 name 做提示，而不必再查一次列表。
      return environment
    },
  },
})
