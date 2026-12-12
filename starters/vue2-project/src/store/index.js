/*
 * 本文件教什么：
 *   组装 Vuex Store：注册四个命名空间模块、根 getters、持久化插件；刷新时用本地快照水合 state。
 * API / 语法最小用法：
 *   Vue.use(Vuex)
 *   const store = new Vuex.Store({ modules, getters, plugins: [createPersistPlugin()] })
 *   store.getters.activeEnvironment
 * 在数据流里起什么作用：
 *   它是全应用唯一的全局状态容器。组件通过 mapState/mapGetters 或 this.$store 读取，
 *   通过 dispatch 写入；插件监听 mutation 做持久化。
 * 常见错误：
 *   1. 忘记 `Vue.use(Vuex)`：报 “Cannot read property 'call' of undefined”，因为混入没注册；
 *   2. 模块没写 namespaced: true：不同模块的同名 mutation 互相覆盖；
 *   3. 在模块 state 里引用同一个种子对象：两个 store 实例共享数据（本文件用工厂函数避免）。
 * 相关文件：
 *   src/store/modules/*.js、src/store/plugins/persist.js、src/main.js。
 * 阅读顺序：
 *   src/store/modules/settings.js → 本文件 → src/main.js → src/views/DashboardView.vue。
 */

import Vue from 'vue'
import Vuex from 'vuex'

import collectionsModule, { createCollectionsState } from './modules/collections'
import historyModule, { createHistoryState } from './modules/history'
import environmentsModule, { createEnvironmentsState } from './modules/environments'
import settingsModule, { createSettingsState } from './modules/settings'
import { hydrateState, createPersistPlugin } from './plugins/persist'

// Vue 2 的插件注册是全局的：Vue.use 只需执行一次，且必须在 new Vue 之前。
// main.js 也会 import 本文件，因此顺序天然正确。
Vue.use(Vuex)

/**
 * 创建 store 的工厂。
 * 为什么包成函数：测试或“重置全部数据”时可以拿到一个全新的 store；
 * 同时把“刷新后水合”的逻辑集中在这里，各模块文件保持纯状态声明。
 */
export function createStore() {
  const persisted = hydrateState()

  return new Vuex.Store({
    // 根 state 不存放业务字段，全部下沉到命名空间模块，避免 this.$store.state.theme
    // 与 settings.theme 两处读写同一份数据。
    state: {},

    getters: {
      // 根 getter 直接转发模块 getter：组件里可以少写一层命名空间，
      // 例如 mapGetters(['activeEnvironment']) 而不是 ['environments/active']。
      activeEnvironment: (state, getters) => getters['environments/active'],
      activeEnvironmentName: (state, getters) => getters['environments/activeLabel'],
      collectionCount: (state, getters) => getters['collections/all'].length,
      totalRequests: (state, getters) => getters['collections/totalRequests'],
      historyCount: (state, getters) => getters['history/count'],
      settings: (state) => state.settings
    },

    modules: {
      // 三个模块用工厂覆盖 state：有本地快照就用快照，没有就回落到种子数据。
      collections: {
        ...collectionsModule,
        state: createCollectionsState(persisted.collections)
      },
      history: {
        ...historyModule,
        state: createHistoryState(persisted.history)
      },
      environments: {
        ...environmentsModule,
        state: createEnvironmentsState(persisted.environments)
      },
      settings: {
        ...settingsModule,
        state: createSettingsState(persisted.settings)
      }
    },

    // 插件在 store 创建完成后立即注册；之后任何 mutation 都会触发持久化。
    plugins: [createPersistPlugin()]
  })
}

// 应用只用一个 store 实例；命名导出供测试/重置使用。
const store = createStore()

// @card VUE2-14.2 Vue 2 对应写法是 mapGetters / 手写 computed：Vue 3 的 toRef(state, 'x') 把某个属性
// 取成独立的 ref，原对象变化时 ref 同步；Vue 2 里等价的“单个属性引用”是 mapGetters：
//   computed: { active: mapGetters(['activeEnvironment']).activeEnvironment }
// 生成的是 computed getter，读取时永远取最新值，且不需要 .value。
export default store

// @card VUE2-14.1 Vue 2 对应写法是 mapState/mapGetters 展开到 computed：Vue 3 的 toRefs(reactiveObj)
// 把整个对象拆成一组 ref，解构后仍保持响应式；Vue 2 的对应物是
//   computed: { ...mapState('settings', ['theme', 'density']) }
// 展开后每个字段都是独立 computed，模板/JS 里直接写 this.theme。
// 两者的共同点：解构本身会“断开”响应式，必须借助 mapXxx/toRefs 这类工具重新接上。

/*

 * ── 阅读复盘：根 store ─────────────────────────────────────
 * 根 store 负责组装模块、注册插件、暴露跨模块 getter。
 *
 * 【1】Vue.use(Vuex)
 * 必须在 new Vuex.Store 之前；否则 store 注入不到组件。
 * main.js 里也在创建根实例前 use，顺序不能反。
 *
 * 【2】namespaced
 * 每个模块 namespaced: true，action 调用要带前缀：
 * dispatch('collections/createCollection')。命名空间避免不同模块
 * 出现同名 action（如 save）。代价是字符串更长，可用常量收口。
 *
 * 【3】root getters
 * activeEnvironment、collectionCount、totalRequests、historyCount：
 * 跨模块聚合。组件只读这些 getter，不需要知道数据在哪个模块。
 *
 * 【4】plugins
 * persistPlugin 订阅 mutation 并写 localStorage；它需要 store 实例，
 * 所以放在 plugins 数组里，由 Vuex 在创建时调用。
 *
 * 【5】严格模式
 * 开发环境可以开 strict: true 检测“mutation 外改 state”；
 * 本项目没开，因为 persist 插件在 subscribe 里读取，不影响；
 * 但开启后性能下降，生产必须关。教学项目默认关闭以减少噪音。
 *
 * 【6】为什么没有 ui 模块
 * toast 是瞬时 UI 状态，用事件总线更轻；选中项、tab 属于页面
 * 本地状态。把所有状态塞进 Vuex 会让 store 变成垃圾桶。
 *
 * 【7】常见错误：在模块 action 里 import 根 store
 * 会造成循环依赖；需要跨模块时用 rootState/rootGetters 参数，
 * 或 dispatch 带 { root: true }。
 *
 * 【8】测试建议
 * 1）dispatch 带命名空间的 action 能改 state；
 * 2）root getter 随模块变化更新；
 * 3）刷新后 persist 恢复；
 * 4）未注册的模块 action 应报错（拼写检查）。


 */

// @card VUE2-14.3 Vuex mutations 与同步提交
// Vue 2 对应写法：修改 state 的唯一合法入口是 mutation：`commit('TYPE', payload)`。

// @card VUE2-14.4 Vuex actions 与异步流程
// Vue 2 对应写法：action 处理异步：`actions: { load({ commit, state, dispatch, getters, rootState }, payload) {} }`。

// @card VUE2-14.5 Vuex modules 与命名空间
// Vue 2 对应写法：`modules: { requests, environment }` 把大 store 拆成模块；模块有独立 state/getters/mutations/actions。

// @card VUE2-14.6 Vuex 插件与 localStorage 持久化
// Vue 2 对应写法：插件是函数：`store => { store.subscribe((mutation, state) => ...) }`，在 `plugins` 数组注册。
