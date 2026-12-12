/*
 * 本文件教什么：
 *   环境变量模块：多个环境、同一时间只有一个激活、变量行 CRUD。
 * API / 语法最小用法：
 *   store.getters['environments/active'] // { id, name, variables: [...] }
 *   store.dispatch('environments/setActive', 'env-local')
 * 在数据流里起什么作用：
 *   发送请求前，requestRunner 用 getters['environments/active'] 做 {{变量}} 替换；
 *   环境页负责新增/编辑环境与变量；顶栏显示当前激活环境名。
 * 常见错误：
 *   1. 用布尔 active 存在每个环境上：切换时忘把旧环境置 false，出现两个激活环境；
 *   2. 删除激活环境后 activeId 指向不存在的 id：替换变量时拿不到环境，URL 里残留 {{BASE_URL}}；
 *   3. 变量 key 重复：后一个静默覆盖前一个，用户以为第一个生效。
 * 相关文件：
 *   src/api/http.js（applyVariables）、src/views/EnvironmentsView.vue、src/components/AppShell.vue。
 * 阅读顺序：
 *   src/data/seed.js → 本文件 → src/api/http.js → src/views/EnvironmentsView.vue。
 */

import { createId } from '@/utils/id'
import { createSeedEnvironments } from '@/data/seed'

/**
 * 初始 state 工厂。
 * activeId 单独存一份而不是存在每个环境上：单一事实来源，避免“两个激活”状态。
 */
export function createEnvironmentsState(persisted) {
  const environments = Array.isArray(persisted) ? persisted : createSeedEnvironments()
  const active = environments.find((item) => item.active) || environments[0]
  return {
    environments,
    activeId: active ? active.id : ''
  }
}

// @card VUE3-2.1.5 Vue 2 对应写法是“直接引用 state 对象”：Vue 3 的 ref 嵌进 reactive 会自动解包，
// 访问时不用 .value；Vue 2 没有这层包装，activeId 与 environments 都是普通属性，
// 在 getter 里直接 currentState.environments 读取即可，不存在解包/不解包的差异。
const state = createEnvironmentsState()

export default {
  namespaced: true,
  state,

  getters: {
    all: (currentState) => currentState.environments,

    active: (currentState) =>
      currentState.environments.find((item) => item.id === currentState.activeId) || null,

    byId: (currentState) => (id) => currentState.environments.find((item) => item.id === id) || null,

    // 顶栏要显示“httpbin（2 个变量）”，派生值放 getter，模板里保持简单。
    activeLabel: (currentState, getters) => {
      const active = getters.active
      if (!active) return '未选择环境'
      return `${active.name}（${active.variables.length} 个变量）`
    }
  },

  // TODO [阶段 7 · 环境变量] @todo VUE3-3.1.5
  // 目标：让“当前激活环境”成为可追踪的派生值——getter active 只依赖 activeId 与 environments，切换后所有读取方自动更新
  // 输入：SET_ACTIVE 的 id、state.activeId、state.environments、variables 数组
  // 输出：active 返回对应环境对象（不存在时 null）；activeLabel 形如「httpbin（2 个变量）」；SET_ACTIVE 同时同步每个环境的 active 镜像
  // 验收：环境页点「启用」后顶栏环境名立刻变化；回到请求详情发送，URL 里的 {{BASE_URL}} 用新环境替换；导出数据里只有被激活的环境 active 为 true
  // 提示：getter 的依赖是函数体里真正读到的属性；activeId 变化会触发重算，但若把 active 结果缓存到别处就不会更新。SET_ACTIVE 里先校验 id 存在，再写 activeId 并遍历写 item.active
  mutations: {
    SET_ACTIVE(currentState, id) {
      // 占位：只改 activeId，环境对象上的 active 镜像没有同步。
      if (!currentState.environments.some((item) => item.id === id)) return
      currentState.activeId = id
    },

    ADD_ENVIRONMENT(currentState, environment) {
      currentState.environments.push(environment)
    },

    UPDATE_ENVIRONMENT(currentState, { id, patch }) {
      const environment = currentState.environments.find((item) => item.id === id)
      if (!environment) return
      Object.assign(environment, patch)
    },

    REMOVE_ENVIRONMENT(currentState, id) {
      currentState.environments = currentState.environments.filter((item) => item.id !== id)
      // 删除的正好是激活环境：自动切到剩下的第一个，保证 active 永远有效。
      if (currentState.activeId === id) {
        const fallback = currentState.environments[0]
        currentState.activeId = fallback ? fallback.id : ''
      }
    },

    REPLACE_STATE(currentState, environments) {
      const list = Array.isArray(environments) ? environments : []
      currentState.environments = list
      const active = list.find((item) => item.active) || list[0]
      currentState.activeId = active ? active.id : ''
    }
  },

  actions: {
    createEnvironment({ commit }, payload = {}) {
      const environment = {
        id: createId('env'),
        name: String(payload.name || '新环境').trim(),
        active: false,
        // 表单创建时可能已经填了变量；这里逐行拷贝，避免表单草稿与 store 共享同一数组。
        variables: Array.isArray(payload.variables)
          ? payload.variables.map((row) => ({ ...row }))
          : []
      }
      commit('ADD_ENVIRONMENT', environment)
      return environment
    },

    saveEnvironment({ commit }, { id, patch }) {
      commit('UPDATE_ENVIRONMENT', { id, patch })
    },

    deleteEnvironment({ commit }, id) {
      commit('REMOVE_ENVIRONMENT', id)
    },

    setActive({ commit }, id) {
      commit('SET_ACTIVE', id)
    }
  }
}

/*
 * ── 逐段导读：环境模块的“单一激活”不变式 ───────────────────────
 *
 * 【1】activeId 是唯一事实来源。
 *   每个环境对象里也保留 active 布尔值，但它只是 activeId 的镜像：
 *   模板遍历环境列表时要显示“谁被选中”，直接读 item.active 比每次比较 id 方便。
 *   关键是所有写入都经过 SET_ACTIVE：它先把所有环境的 active 置 false，
 *   再把目标置 true，并同步 activeId。视图绝不直接改这两个字段。
 *
 * 【2】为什么不在环境对象上直接切换 active 布尔值。
 *   那样会出现“两个 true”或“零个 true”的中间态；如果某次 mutation 只改了一个对象，
 *   另一个仍是 true，getter active 用 find 会返回第一个，用户看到的与数据不一致。
 *   集中在一个 mutation 里改完整数组，状态转换是原子的（Vuex 同步执行）。
 *
 * 【3】删除激活环境时自动选下一个。
 *   REMOVE_ENVIRONMENT 先 filter 出新数组，再检查 activeId 是否还在：
 *   不在就选新数组第一个；空数组则 activeId=''。
 *   这样“删除当前环境”不会让后续发送拿到 undefined，URL 里也就不会残留 {{BASE_URL}}。
 *   但 getter active 仍可能返回 undefined（用户删光了所有环境）；
 *   applyVariables 必须能处理“没有环境”的情况，返回原字符串。
 *
 * 【4】getters.activeLabel 给顶栏用。
 *   形如 `httpbin（2 个变量）`：既显示名字又显示变量数，用户切换前能判断“这个环境配了几个变量”。
 *   没有环境时返回“未激活环境”，而不是空串——空串会让顶栏出现一个空白按钮。
 *
 * 【5】setActive 传入不存在的 id 时静默忽略。
 *   mutation 里 find 不到目标就直接 return；这可能是竞态（环境刚被删），
 *   不抛错可以让 UI 保持稳定。真实项目可以加 dev 警告，但不要在生产抛异常。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. 只改 active 布尔值不改 activeId：getter active 用 activeId 查，UI 看起来切了，
 *    实际发送仍用旧环境。两者必须在同一个 mutation 里更新。
 * 2. 用 v-model 绑 getter active：getter 只读；切换必须 dispatch setActive。
 * 3. 环境变量 key 重复：applyVariables 用 reduce 构建 map，后者覆盖前者；
 *    保存时可以去重并提示，当前版本允许重复但文档写明“后者生效”。
 * 4. 持久化插件恢复数据时 activeId 指向已不存在的环境：createEnvironmentsState
 *    会兜底选第一个，避免刷新后“没有激活环境”。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 + Pinia 里通常用 useState 或 defineStore 的 state；activeId 的做法完全一样。
 * Vue 2 的 Vuex 模块需要 namespaced: true，Pinia 默认就是独立 store，没有前缀。
 * 迁移时 SET_ACTIVE 里的循环可以保留，只是从 mutation 搬进 action。
 */

