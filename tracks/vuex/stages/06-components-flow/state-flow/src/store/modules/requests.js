export default {
  namespaced: true,
  state: () => ({
    requests: [],
  }),
  getters: {
    all: (state) => state.requests,
    total: (state) => state.requests.length,
  },
  mutations: {
    ADD_REQUEST(state, request) {
      state.requests.unshift(request)
    },
  },
  actions: {
    createRequest({ commit }, payload = {}) {
      // TODO: 补全一次完整的状态流：
      // 1. 生成 id（例如 'r-' + Date.now()）和 createdAt（Date.now()）
      // 2. 组装新请求对象 { id, createdAt, method: payload.method || 'GET', url: payload.url || '' }
      // 3. commit('ADD_REQUEST', request) 并 return request
    },
  },
}
