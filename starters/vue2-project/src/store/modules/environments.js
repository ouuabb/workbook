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

  mutations: {
    SET_ACTIVE(currentState, id) {
      // 只在 id 真实存在时才切换，避免 UI 传入过期 id 把 activeId 置空。
      if (!currentState.environments.some((item) => item.id === id)) return
      currentState.activeId = id
      // 同步把 active 标记写回各环境，便于导出数据时保持自描述。
      currentState.environments.forEach((item) => {
        item.active = item.id === id
      })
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


/*

 * ── 阅读复盘：环境变量模块 ─────────────────────────────────
 * 这一模块的核心不是 CRUD，而是“同一时间只有一个 active 环境”
 * 这个不变式，以及变量替换所需的数据形状。
 *
 * 【1】state
 * { environments: [ { id, name, active, variables: [{id,key,value,enabled}] } ] }
 * variables 与 headers 共用 KeyValueEditor 的形状，减少组件分支。
 *
 * 【2】active 不变式
 * 最多一个 active=true。setActive 在一次 mutation 里把所有环境
 * map 成 active=false，再把目标改成 true。不要分两次 commit：
 * 订阅者可能读到中间态。
 *
 * 【3】getters
 * allEnvironments；activeEnvironment = find(active) || list[0]；
 * activeEnvironmentName 给外壳显示。兜底到第一个环境，保证发送时
 * 总有变量可用；UI 上应提示这是兜底。
 *
 * 【4】createEnvironment
 * 默认 name“新环境”、active=false、variables=[]。不自动激活，
 * 避免用户只是点“新建”就切走了线上环境。
 *
 * 【5】saveEnvironment
 * 合并 name/variables；如果 patch 带 active=true，走 setActive
 * 的同一套逻辑，不能直接赋值，否则会出现两个 active。
 *
 * 【6】deleteEnvironment
 * filter 删除；如果删的是 active，自动把剩下的第一个设为 active。
 * 如果删光了，activeEnvironment 返回 null，发送时提示“无环境”。
 *
 * 【7】setActive 的幂等
 * 点击已激活环境不应产生新状态；先判断 id 是否相同，相同直接返回。
 * 这能避免无意义的 persist 写入与订阅回调。
 *
 * 【8】normalizeVariables
 * 过滤空 key、trim、补 id、enabled 默认 true。变量值允许 {{OTHER}}
 * 引用，但这里不做解析；解析只在 resolveUrl 里做，避免两套规则。
 *
 * 【9】常见错误：直接改 active 布尔
 * 在视图里 env.active = true 会绕过 mutation，可能留下两个 active，
 * 且 persist 收不到通知。所有写操作必须 dispatch。
 *
 * 【10】常见错误：变量 key 大小写
 * 替换是大小写敏感的；BASE_URL 与 base_url 是两个变量。
 * 保存时保留原大小写，预览区显示解析结果让用户自查。
 *
 * 【11】测试建议
 * 1）激活 B 后 A 自动取消；
 * 2）删除 active 后第一个环境接管；
 * 3）新建环境不自动激活；
 * 4）变量替换使用 active 环境；
 * 5）刷新后 active 保持。


 */
