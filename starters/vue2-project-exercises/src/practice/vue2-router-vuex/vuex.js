/*
 * Vuex 专项练习骨架。
 *
 * 这里不是应用入口，不会被项目自动 import。
 * 目的：把 Vuex 的核心对象单独拆出来，练习 state / getters / mutations / actions / modules / 持久化。
 *
 * 练习方式：
 * 1. 先读对应知识卡；
 * 2. 每个 TODO 写真实实现；
 * 3. 对照 src/store/ 下的完整实现。
 *
 * 注意：这里故意不写核心卡标记，不参与 69 张核心卡的覆盖统计。
 */

/**
 * VUE2-12.1.1 Vuex 是什么
 *
 * 目标：解释并写出 Vuex 的最小安装形状。
 * 要求：返回一个对象，说明 state/getters/mutations/actions/modules 各自职责；
 * 不要真的创建全局单例，避免重复安装。
 *
 * TODO：返回最小 Store 配置对象。
 */
export function createStoreOptions() {
  throw new Error('TODO VUE2-12.1.1：写 state/getters/mutations/actions/modules')
}

/**
 * VUE2-12.2.1 state 与 mapState
 *
 * 目标：返回 collections 模块的 state。
 * 输入：seed（种子数据）
 * 输出：{ list: [...], loaded: boolean }
 *
 * 要求：state 必须是函数返回的新对象；不要直接引用 seed，避免多个 store 共享。
 *
 * TODO：实现工厂。
 */
export function createCollectionsState(seed) {
  throw new Error('TODO VUE2-12.2.1：创建独立 state')
}

/**
 * VUE2-12.3.1 getters 与派生状态
 *
 * 目标：根据 state 返回只读派生值。
 * 输出：
 * - all：当前集合列表；
 * - byId：id => collection；
 * - totalRequests：所有集合请求总数。
 *
 * 要求：getters 不修改 state，不写副作用。
 *
 * TODO：实现 collections getters。
 */
export function createCollectionGetters() {
  throw new Error('TODO VUE2-12.3.1：实现 getters')
}

/**
 * VUE2-12.4.1 mutations 与 actions
 *
 * 目标：实现添加集合。
 * mutation：ADD_COLLECTION(state, collection)
 * action：addCollection({ commit }, payload)
 *
 * 要求：
 * - mutation 只做同步赋值；
 * - action 负责生成 id、补默认字段，再 commit；
 * - 不要返回可变引用。
 *
 * TODO：返回 { ADD_COLLECTION, addCollection }。
 */
export function createCollectionOperations() {
  throw new Error('TODO VUE2-12.4.1：实现 mutation 和 action')
}

/**
 * VUE2-12.5.1 modules 与 namespaced
 *
 * 目标：把 collections 模块包成 namespaced 模块。
 * 输出：{ namespaced: true, state, getters, mutations, actions }
 *
 * 要求：所有 action/dispatch 使用 `collections/xxx` 前缀。
 *
 * TODO：组装模块。
 */
export function createCollectionsModule() {
  throw new Error('TODO VUE2-12.5.1：组装 namespaced 模块')
}

/**
 * VUE2-12.6.1 组件里怎么用 Vuex
 *
 * 目标：返回组件里读 Vuex 的等价写法说明。
 * 要求：分别给出 mapState/mapGetters 和 this.$store 两种方式；
 * 不要直接改 this.$store.state。
 *
 * TODO：返回示例说明对象。
 */
export function explainStoreUsage() {
  throw new Error('TODO VUE2-12.6.1：写 mapState/mapGetters 与 dispatch 示例')
}

/**
 * 扩展：持久化插件（对应 store/plugins/persist.js）
 *
 * 目标：返回一个 Vuex 插件函数。
 * 要求：
 * - 用 store.subscribe 监听 mutation；
 * - 按模块前缀写入 localStorage；
 * - 返回 unsubscribe；
 * - localStorage 失败时不要抛到页面。
 *
 * TODO：实现插件。
 */
export function createPersistPlugin() {
  throw new Error('TODO 扩展：实现 Vuex 持久化插件')
}
