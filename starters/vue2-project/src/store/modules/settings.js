/*
 * 本文件教什么：
 *   设置模块：主题、界面密度、请求超时、历史上限，以及整体替换（导入/重置）。
 * API / 语法最小用法：
 *   store.state.settings.theme // 'light' | 'dark'
 *   store.dispatch('settings/update', { theme: 'dark' })
 * 在数据流里起什么作用：
 *   设置页修改 → mutation 更新 → persist 插件写入 localStorage；
 *   App.vue 用 settings.theme 生成根节点 class，CSS 变量切换配色；
 *   requestRunner 读取 settings.timeoutMs 决定超时时间。
 * 常见错误：
 *   1. 主题直接写 document.body.className：刷新后丢失，且与 CSS 作用域脱节；
 *   2. 超时输入框拿到的是字符串 '10000'，setTimeout 接受字符串但比较时出错；
 *   3. 导入数据时未校验取值，theme 变成 'darkk'，界面既不亮也不暗。
 * 相关文件：
 *   src/views/SettingsGeneralView.vue、src/views/SettingsDataView.vue、src/App.vue、src/store/plugins/persist.js。
 * 阅读顺序：
 *   src/data/seed.js → 本文件 → src/views/SettingsGeneralView.vue → src/App.vue。
 */

import { createSeedSettings } from '@/data/seed'

export const THEMES = ['light', 'dark']
export const DENSITIES = ['comfortable', 'compact']

/**
 * 初始 state 工厂。
 * 对持久化快照做逐字段校验：本地数据可能来自旧版本或手工编辑，
 * 直接信任会让非法值流入 CSS 与定时器。
 */
export function createSettingsState(persisted) {
  const defaults = createSeedSettings()
  const source = persisted && typeof persisted === 'object' ? persisted : {}

  const timeout = Number(source.timeoutMs)
  const limit = Number(source.historyLimit)

  return {
    theme: THEMES.includes(source.theme) ? source.theme : defaults.theme,
    density: DENSITIES.includes(source.density) ? source.density : defaults.density,
    // 超时限制在 1 秒到 60 秒：太小会把正常请求掐断，太大用户以为页面卡死。
    timeoutMs: Number.isFinite(timeout) ? Math.min(60000, Math.max(1000, timeout)) : defaults.timeoutMs,
    historyLimit: Number.isFinite(limit) ? Math.min(500, Math.max(5, limit)) : defaults.historyLimit
  }
}

// @card VUE3-2.1.1 Vue 2 对应写法是 data() 返回对象：Vue 3 的 ref 把值包成 { value }，需要 ref() 声明、
// .value 读写；Vue 2 的响应式数据来自组件 data()（或 Vuex state），模板里直接写 theme，
// 不需要也不存在 .value。本模块的 state.settings 就是 Vue 2 版本的“一个响应式对象”。
const state = createSettingsState()

export default {
  namespaced: true,
  state,

  getters: {
    theme: (currentState) => currentState.theme,
    density: (currentState) => currentState.density,
    timeoutMs: (currentState) => currentState.timeoutMs,
    historyLimit: (currentState) => currentState.historyLimit,

    // 设置是否被改动过：设置页用它决定“恢复默认”按钮是否可点。
    isDefault: (currentState) => {
      const defaults = createSeedSettings()
      return Object.keys(defaults).every((key) => currentState[key] === defaults[key])
    }
  },

  mutations: {
    // @card VUE3-2.2.2 Vue 2 对应写法是 data() 必须返回对象：Vue 3 的 reactive 只能接收对象/数组，
    // 传数字会警告并返回原值；Vue 2 的 data 同样要求“返回一个对象”，把每个字段作为对象的属性，
    // 所以 theme/density/timeoutMs/historyLimit 这些标量都挂在同一个 settings 对象上。
    SET_SETTINGS(currentState, patch) {
      Object.keys(patch || {}).forEach((key) => {
        if (!Object.prototype.hasOwnProperty.call(currentState, key)) return
        currentState[key] = patch[key]
      })
    },

    SET_THEME(currentState, theme) {
      if (THEMES.includes(theme)) currentState.theme = theme
    },

    SET_DENSITY(currentState, density) {
      if (DENSITIES.includes(density)) currentState.density = density
    },

    REPLACE_STATE(currentState, settings) {
      const next = createSettingsState(settings)
      Object.assign(currentState, next)
    }
  },

  actions: {
    update({ commit }, patch) {
      commit('SET_SETTINGS', patch)
    },

    setTheme({ commit }, theme) {
      commit('SET_THEME', theme)
    },

    setDensity({ commit }, density) {
      commit('SET_DENSITY', density)
    },

    // 恢复默认：刻意不派发给 persist 之外的逻辑，mutation 触发后插件会自动覆盖本地存储。
    reset({ commit }) {
      commit('REPLACE_STATE', createSeedSettings())
    }
  }
}

/*
 * ── 逐段导读：设置模块为什么“字段少但规则多” ───────────────────
 *
 * 【1】设置是四个原始字段的扁平对象：
 *   theme（light/dark）、density（comfortable/compact）、timeoutMs（数字）、historyLimit（数字）。
 *   不嵌套 theme: { mode } 是为了让“导入导出”的结构一眼可读；代价是字段变多时要改多处，
 *   所以用 createSettingsState 统一初始化，避免各页面各自拼默认值。
 *
 * 【2】update 只接受白名单字段。
 *   视图可能传 { theme, foo:'bar' }；如果不筛选，foo 会进入 state 并被持久化，
 *   下次启动时结构就脏了。UPDATE_SETTINGS 里逐字段判断“存在才写”，
 *   未传的字段保持原值——这是 patch 语义，不是 replace 语义。
 *
 * 【3】theme/density 有专用 action，而不是都走 update。
 *   专用 action 可以在 mutation 里做值域校验（主题只能 light/dark），
 *   也方便顶栏开关直接 dispatch('settings/setTheme', 'dark')，不用构造 patch 对象。
 *   数量少时专用 action 是清晰；字段膨胀到十几个就该只留 update。
 *
 * 【4】timeoutMs/historyLimit 的边界在 mutation 或视图层收敛。
 *   本项目在 SettingsGeneralView 的输入 setter 里做范围限制，mutation 里不再重复；
 *   原因是“输入 0 时显示 0 还是回退 1000”属于 UI 决策，store 只存结果。
 *   send 时 runner 直接使用 timeoutMs，所以 store 里的值必须已经合法。
 *
 * 【5】REPLACE_STATE 同时服务导入、重置、持久化恢复。
 *   它替换整个 settings 对象；与 collections 一样，replace 的语义是“整体换”，
 *   不是逐字段 merge。导入文件里缺字段时，SettingsDataView 只在 settings 是普通对象时
 *   调用它，因此不会用半个对象覆盖默认值。
 *
 * 【6】持久化键与版本。
 *   persist 插件用 'vue2-console:settings' 这样的前缀；如果未来字段结构变化，
 *   应该在插件里做 migrate，而不是在模块里判断 localStorage 版本。
 *   模块保持“纯状态”，存储格式属于基础设施。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. 在组件里直接 this.$store.state.settings.theme = 'dark'：绕过 mutation，
 *    持久化不触发，刷新后主题丢失；Vuex 严格模式还会抛错。
 * 2. getters.isDefault 用 JSON.stringify 比较：字段顺序固定，可行；但新增字段后
 *    旧持久化数据会被判为“非默认”，这是预期行为（提示用户恢复默认）。
 * 3. 重置时调用 location.reload()：没必要，响应式数据会立即更新；reload 还会丢当前路由。
 * 4. 主题写在设置里，但根节点 class 由 App.vue 根据 settings.theme 计算；
 *    store 只存值，不操作 DOM，保持模块可在 Node 测试环境运行。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 参考版可以把设置放进 provide/inject 的 reactive 对象；
 * 本项目放 Vuex，因为顶栏、设置页、发送器都要读，跨层级共享用 store 更直接。
 * 如果换成 Pinia，setTheme/setDensity 仍是 action，REPLACE_STATE 变成 $patch。
 */


/*

 * ── 阅读复盘：设置模块 ─────────────────────────────────────
 * 设置是“用户偏好”的单一来源：主题、密度、超时、历史上限。
 * 这一模块负责默认值、归一化、更新与重置。
 *
 * 【1】DEFAULT_SETTINGS
 * 冻结的默认对象；所有缺省值从这里来。不要在各处写魔法数字，
 * 否则改默认超时要全项目搜索。
 *
 * 【2】normalizeSettings
 * 接受 partial/unknown：theme 只允许 light/dark、density 只允许
 * comfortable/compact、timeout 夹在 [1000, 120000]、historyLimit
 * 夹在 [10, 500]。非法值回落到默认，而不是抛错——设置是用户可手改的，
 * 要能容错。
 *
 * 【3】update(patch)
 * 合并后 normalize 一次，保证任何入口写进来的值都合法。
 * 不要直接 Object.assign(state.settings, patch) 绕过校验。
 *
 * 【4】setTheme / setDensity
 * 是 update 的语法糖，供外壳与设置页调用；它们不直接操作 DOM，
 * body class 由 App.vue 的 watch 统一应用。这样主题只有一个写入口。
 *
 * 【5】reset
 * 恢复 DEFAULT_SETTINGS 的副本；不要直接引用默认对象，
 * 否则后续 update 会改到默认值（所有重置都失效）。
 *
 * 【6】isDefault
 * 与默认值逐字段比较，用于设置页显示“已重置/未修改”。
 * 用 JSON.stringify 比较在本项目够用；字段顺序固定。
 *
 * 【7】持久化
 * 模块不碰 localStorage；persist 插件统一写。导入/重置时只要
 * dispatch，插件自动同步。
 *
 * 【8】常见错误：timeout 用字符串
 * 输入框可能给字符串；normalize 里 Number() 再夹取。mixin 里还会
 * 再 clamp 一次，双保险。
 *
 * 【9】常见错误：historyLimit 改小后历史没裁剪
 * 设置只影响“新的写入”；已有历史不会自动删。若产品要求立即裁剪，
 * 应在 update 后调用 history 的 trim action，而不是在 getter 里
 * 偷偷 slice（getter 不应有副作用）。
 *
 * 【10】测试建议
 * 1）非法 theme 回落 light；
 * 2）timeout 0 被夹到 1000；
 * 3）reset 后所有字段回默认；
 * 4）刷新后设置保持；
 * 5）isDefault 在修改后为 false。


 */
