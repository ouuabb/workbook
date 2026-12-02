// 多文件示例的配套源码。键名对应 lessons.js 里的 slug。
// 页面会把这些文件按“配套文件”逐个渲染，不需要用户自己猜依赖。
export default {
  'vuex-core': [
    {
      label: 'src/store/modules/counter.js',
      lang: 'js',
      source: `// 命名空间模块：所有 mutation/action 都只影响 counter 这一块
const state = () => ({
  count: 0,
  pending: false
})

const getters = {
  double: (state) => state.count * 2
}

const mutations = {
  INCREMENT(state, amount = 1) {
    state.count += amount
  },
  SET_PENDING(state, pending) {
    state.pending = pending
  }
}

const actions = {
  // action 可以包含异步；mutation 只做同步修改
  async incrementAsync({ commit, state }) {
    if (state.pending) return
    commit('SET_PENDING', true)
    await new Promise((resolve) => setTimeout(resolve, 500))
    commit('INCREMENT', 1)
    commit('SET_PENDING', false)
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}`
    },
    {
      label: 'src/store/index.js',
      lang: 'js',
      source: `import Vue from 'vue'
import Vuex from 'vuex'
import counter from './modules/counter'

Vue.use(Vuex)

// 把模块挂到 store 上，组件才能用 mapState('counter')
export default new Vuex.Store({
  modules: { counter }
})`
    }
  ],

  'vuex-modules': [
    {
      label: 'src/store/modules/playground.js',
      lang: 'js',
      source: `// 便签模块：只负责 notes 与筛选
const state = () => ({
  notes: [
    { id: 'n-1', text: '先跑通，再复写', mood: 'calm' },
    { id: 'n-2', text: '把 action 当成异步入口', mood: 'idea' }
  ]
})

const getters = {
  counts: (state) => ({
    all: state.notes.length,
    idea: state.notes.filter((note) => note.mood === 'idea').length,
    calm: state.notes.filter((note) => note.mood === 'calm').length
  })
}

const mutations = {
  ADD_NOTE(state, note) {
    state.notes.unshift(note)
  }
}

const actions = {
  addNote({ commit }, { text, mood = 'idea' }) {
    commit('ADD_NOTE', {
      id: 'n-' + Date.now(),
      text,
      mood
    })
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}`
    },
    {
      label: 'src/store/modules/progress.js',
      lang: 'js',
      source: `// 进度模块：与便签完全独立，便于单独测试
const state = () => ({
  completed: ['template', 'directives']
})

const getters = {
  count: (state) => state.completed.length,
  isDone: (state) => (slug) => state.completed.includes(slug)
}

const mutations = {
  TOGGLE(state, slug) {
    if (state.completed.includes(slug)) {
      state.completed = state.completed.filter((item) => item !== slug)
    } else {
      state.completed.push(slug)
    }
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations
}`
    },
    {
      label: 'src/store/index.js',
      lang: 'js',
      source: `// 把两个命名空间模块注册到同一个 store
import Vue from 'vue'
import Vuex from 'vuex'
import playground from './modules/playground'
import progress from './modules/progress'

Vue.use(Vuex)

export default new Vuex.Store({
  modules: { playground, progress }
})`
    }
  ],

  'router-basics': [
    {
      label: 'src/router/index.js',
      lang: 'js',
      source: `import Vue from 'vue'
import Router from 'vue-router'
import TaskRoutePanel from '../views/TaskRoutePanel.vue'

Vue.use(Router)

export default new Router({
  mode: 'history',
  routes: [
    {
      path: '/lesson/:slug',
      name: 'lesson',
      component: TaskRoutePanel,
      // props: true 把 params 变成组件 props，组件不再到处读 $route
      props: true
    },
    { path: '*', redirect: '/lesson/watch' }
  ]
})`
    }
  ]
}
