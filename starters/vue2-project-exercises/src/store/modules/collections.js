/*
 * 本文件教什么：
 *   集合与请求的 CRUD 状态模块：数组增删改、按 id 查找、派生统计。
 * API / 语法最小用法：
 *   store.getters['collections/byId']('demo')
 *   store.dispatch('collections/saveRequest', { collectionId: 'demo', requestId: 'demo', patch })
 * 在数据流里起什么作用：
 *   视图只读 getters、只派发 actions；actions 生成 id 后 commit mutations；
 *   持久化插件监听到 mutation，把整个 collections 数组写进 localStorage。
 * 常见错误：
 *   1. 在组件里直接 push 到 state.collections[0].requests：绕过 mutation，开发工具时间线断掉；
 *   2. 按数组下标查找请求：删除后下标变化，会拿到错误的请求；
 *   3. 用 Object.assign 改请求对象后忘了替换数组元素：Vue 2 检测不到新增属性。
 * 相关文件：
 *   src/data/seed.js、src/store/plugins/persist.js、src/views/CollectionsView.vue、src/views/CollectionDetailView.vue。
 * 阅读顺序：
 *   src/data/seed.js → 本文件 → src/store/index.js → src/views/CollectionsView.vue。
 */

import { createId } from '@/utils/id'
import { createSeedCollections } from '@/data/seed'

/**
 * 初始 state 工厂。
 * 传入 persisted（来自 localStorage）时直接使用，否则回落到种子数据。
 * 为什么用工厂而不是常量：重置数据、单元测试、导入都需要一份“全新的”数组。
 */
export function createCollectionsState(persisted) {
  const collections = Array.isArray(persisted) ? persisted : createSeedCollections()
  return { collections }
}

// @card VUE3-2.1.4 Vue 2 对应写法是 data() 返回对象：Vue 2 里没有 ref，任何放进 data 的对象
// 都会被递归 defineProperty 变成响应式；集合数组本身是普通数组，直接放进 Vuex state 即可。
// （Vue 3 的 ref 可以包住对象/数组，模板里自动解包；Vue 2 的等价入口就是 state/data。）
const state = createCollectionsState()

export default {
  namespaced: true,
  state,

  getters: {
    all: (currentState) => currentState.collections,

    // getter 返回函数：调用时才查找，参数变化会重新求值，适合按路由参数取集合。
    byId: (currentState) => (id) => currentState.collections.find((item) => item.id === id) || null,

    // 请求分散在集合内部，查找时先定位集合再定位请求。
    requestById: (currentState) => (collectionId, requestId) => {
      const collection = currentState.collections.find((item) => item.id === collectionId)
      if (!collection) return null
      return collection.requests.find((item) => item.id === requestId) || null
    },

    totalRequests: (currentState) =>
      currentState.collections.reduce((total, collection) => total + collection.requests.length, 0),

    // 仪表盘用：按方法统计请求数量。
    methodStats: (currentState) => {
      const stats = { GET: 0, POST: 0, PUT: 0, PATCH: 0, DELETE: 0 }
      currentState.collections.forEach((collection) => {
        collection.requests.forEach((request) => {
          if (stats[request.method] === undefined) stats[request.method] = 0
          stats[request.method] += 1
        })
      })
      return stats
    }
  },

  // TODO [阶段 3 · 集合 CRUD] @todo VUE3-2.3.4
  // 目标：让集合/请求的“改名、换方法、改 URL、增删字段”都能被 Vue 2 追踪到，并保持列表、详情、侧边栏同步
  // 输入：{ id, patch }（集合）与 { collectionId, requestId, patch }（请求），patch 里可能含原来不存在的字段
  // 输出：UPDATE_COLLECTION / UPDATE_REQUEST 用“替换数组元素”的方式写回，而不是只 Object.assign 到旧对象上
  // 验收：在请求详情页把 name 改成「重命名测试」并保存，左侧列表与页头立即更新；给 patch 加一个新字段后模板能读到；删除后列表立即少一项
  // 提示：Vue 2 追踪不到后加的属性；用 `const next = { ...old, ...patch }` 后 `splice(index, 1, next)`（集合与请求都同理），再用 Vue.set 兜底
  mutations: {
    // @card VUE3-2.2.1 Vue 2 对应写法是 Vue.observable(collection)：Vue 2 没有 reactive()；
    // 需要让普通对象变为响应式时用 Vue.observable，它返回同一对象的响应式版本（2.6+）。
    // Vuex 的 state 已经由 Store 构造时处理过，这里直接赋值即可。
    SET_COLLECTIONS(currentState, collections) {
      currentState.collections = Array.isArray(collections) ? collections : []
    },

    ADD_COLLECTION(currentState, collection) {
      // 用 unshift 让新建的集合出现在列表顶部；若用 push，用户新建后要滚动才能看到。
      currentState.collections.unshift(collection)
    },

    UPDATE_COLLECTION(currentState, { id, patch }) {
      const collection = currentState.collections.find((item) => item.id === id)
      if (!collection) return
      Object.assign(collection, patch)
    },

    REMOVE_COLLECTION(currentState, id) {
      currentState.collections = currentState.collections.filter((item) => item.id !== id)
    },

    ADD_REQUEST(currentState, { collectionId, request }) {
      const collection = currentState.collections.find((item) => item.id === collectionId)
      if (!collection) return
      collection.requests.unshift(request)
    },

    UPDATE_REQUEST(currentState, { collectionId, requestId, patch }) {
      // 占位：直接 Object.assign 到旧对象——已有字段能更新，但 patch 里新增的字段不会被 Vue 2 追踪。
      // TODO 要求改成“复制出新对象 + splice 替换”，见上方阶段 3 的说明。
      const collection = currentState.collections.find((item) => item.id === collectionId)
      if (!collection) return
      const request = collection.requests.find((item) => item.id === requestId)
      if (!request) return
      Object.assign(request, patch)
    },

    REMOVE_REQUEST(currentState, { collectionId, requestId }) {
      const collection = currentState.collections.find((item) => item.id === collectionId)
      if (!collection) return
      collection.requests = collection.requests.filter((item) => item.id !== requestId)
    },

    // 导入/重置时整体替换；注意这是“替换引用”，所有依赖 collections 的 getter 会重新计算。
    REPLACE_STATE(currentState, collections) {
      currentState.collections = Array.isArray(collections) ? collections : []
    }
  },

  actions: {
    createCollection({ commit }, payload = {}) {
      const collection = {
        id: createId('col'),
        name: String(payload.name || '未命名集合').trim(),
        description: String(payload.description || '').trim(),
        baseUrl: String(payload.baseUrl || '').trim(),
        color: payload.color || '#2f6fde',
        requests: []
      }
      commit('ADD_COLLECTION', collection)
      return collection
    },

    saveCollection({ commit }, { id, patch }) {
      commit('UPDATE_COLLECTION', { id, patch })
    },

    deleteCollection({ commit }, id) {
      commit('REMOVE_COLLECTION', id)
    },

    createRequest({ commit }, { collectionId, payload = {} }) {
      const request = {
        id: createId('req'),
        name: String(payload.name || '未命名请求').trim(),
        method: String(payload.method || 'GET').toUpperCase(),
        url: String(payload.url || '').trim(),
        headers: [],
        params: [],
        body: '',
        bodyType: 'none'
      }
      commit('ADD_REQUEST', { collectionId, request })
      return request
    },

    saveRequest({ commit }, { collectionId, requestId, patch }) {
      commit('UPDATE_REQUEST', { collectionId, requestId, patch })
    },

    deleteRequest({ commit }, { collectionId, requestId }) {
      commit('REMOVE_REQUEST', { collectionId, requestId })
    }
  }
}

/*
 * ── 逐段导读：为什么集合模块长成“state 工厂 + getters + 同步 mutation” ──
 *
 * 【1】namespaced: true 的代价与收益。
 *   收益：collections/saveRequest 这样的 action 名不会和 history/environments 冲突；
 *   代价：所有调用都要带前缀，mapActions('collections', [...])、mapGetters('collections', [...])。
 *   本项目有四个领域模块，命名空间是必要的；如果只有一个模块，前缀反而啰嗦。
 *
 * 【2】state 用工厂而不是普通对象。
 *   createCollectionsState(persisted) 让持久化插件可以“用 localStorage 的值启动”，
 *   也让测试/重置可以拿到独立副本。直接 `state: { collections: [...] }`
 *   在单例 store 里没问题，但无法在创建时注入持久化数据。
 *   注意：工厂只在 store 创建时调用一次；之后由 mutation 维护。
 *
 * 【3】getters 只做读取，不做副作用。
 *   all/byId/requestById 是纯查询；totalRequests/methodStats 是派生统计。
 *   把统计放 getter 而不是组件 computed，多个页面（Dashboard、Collections）
 *   可以复用同一口径，不会出现“首页算 4 个、列表算 3 个”的不一致。
 *   byId 返回 undefined 而不是抛错：调用方可能正处于“删除后的下一帧”，
 *   视图应该显示空态，而不是白屏。
 *
 * 【4】mutation 必须是同步的，且只做“最小替换”。
 *   ADD_COLLECTION 用 push；UPDATE_COLLECTION 用 splice 替换整个元素；
 *   REMOVE_COLLECTION 用 filter 生成新数组。
 *   为什么 UPDATE 不直接 Object.assign(collection, patch)？
 *   Vue 2 只能追踪已存在的属性；patch 里若有新字段，直接赋值不会触发更新。
 *   替换整个对象（splice）能让 Vue 看到“数组元素变了”，这是 Vue 2 最稳的更新方式。
 *
 * 【5】action 负责生成 id、归一化输入、组织多次 commit。
 *   createCollection 里先 createId('col')，再补默认 color，最后 commit；
 *   视图不需要知道 id 规则。saveCollection 只接收 { id, patch }，
 *   不把整个对象传进来，减少“误改其它字段”的可能。
 *   createRequest 把 method 统一转大写、url trim、headers/params 初始化空数组，
 *   保证进入 store 的数据形状一致；否则详情页的 KeyValueEditor 可能拿到 undefined。
 *
 * 【6】REPLACE_STATE 是导入/重置的专用 mutation。
 *   它替换整个数组，不逐条合并；语义明确，也避免“删除文件里没有的项”这种复杂 diff。
 *   普通编辑不要用它：整树替换会让所有列表项重新渲染，且丢失“只改了一项”的调试信息。
 *
 * 【7】持久化插件监听 mutation 类型。
 *   本模块不需要 import 任何 storage 代码：插件在 store 层统一把 collections 写盘。
 *   这让模块保持纯粹（只关心领域逻辑），也让“哪些 mutation 触发持久化”集中在一处。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. 在组件里直接 state.collections.push(...)：绕过 mutation，持久化插件不触发，
 *    刷新后数据丢失；Vuex 严格模式下还会直接抛错。
 * 2. byId 里用 find 返回对象后在组件里改它：等于绕过 mutation；
 *    详情页必须复制草稿，原因就在这里。
 * 3. 删除集合时忘记连带删除其请求：本模块的请求都嵌在集合里，删集合自然带走；
 *    如果未来请求独立存储，需要额外清理。
 * 4. 用 index 作为 :key：删除中间项后，复用 DOM 会把输入框内容错位到下一行；
 *    KeyValueEditor 用行 id 作为 key，正是为了避免这个。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 参考版可能用 reactive([]) 或 ref([]) 存集合；Vuex 的模块写法与 Vue 版本无关。
 * 如果迁移到 Pinia，getters 变成 computed、mutations 消失（直接在 action 里改 state）；
 * 本模块把“写”收敛在 mutation，迁移时只需把 mutation 逻辑搬进 action，getters 基本原样。
 */

