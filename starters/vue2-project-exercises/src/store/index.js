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

    // TODO [阶段 2 · 状态与持久化] @todo VUE2-14.2
    // 目标：用根 getters 把模块 getter 汇总成组件直接可用的只读视图（collectionCount/totalRequests/activeEnvironment…）
    // 输入：state（根 state 为空，字段都在命名空间模块里）、getters、persisted 快照
    // 输出：activeEnvironment、activeEnvironmentName、collectionCount、totalRequests、historyCount、settings
    // 验收：顶栏显示当前环境名；仪表盘统计为 2 个集合 / 4 个请求 / 历史条数等于 history/all 长度；刷新后数值与持久化一致
    // 提示：getter 是带缓存的 computed，参数是 (state, getters)；跨模块读 `getters['collections/all']`；数量用数组 length 而不是另存一份计数
    getters: {
      // 占位：返回中性值，保证页面能渲染。TODO 要求换成下面注释里的真实转发。
      // activeEnvironment: (state, getters) => getters['environments/active'],
      // activeEnvironmentName: (state, getters) => getters['environments/activeLabel'],
      // collectionCount: (state, getters) => getters['collections/all'].length,
      // totalRequests: (state, getters) => getters['collections/totalRequests'],
      // historyCount: (state, getters) => getters['history/count'],
      activeEnvironment: () => null,
      activeEnvironmentName: () => '',
      collectionCount: () => 0,
      totalRequests: () => 0,
      historyCount: () => 0,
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
 * 只读卡补充：
 * @card VUE2-14.4 Vuex actions：Vue 2 里 action 收到 context（含 commit/dispatch/state），异步完成后 commit mutation；组件用 mapActions 或 dispatch。
 * @card VUE2-14.5 Vuex modules：Vue 2 的 modules 默认共享根 state，namespaced:true 后 action/mutation/getter 都要带模块前缀。
 */
