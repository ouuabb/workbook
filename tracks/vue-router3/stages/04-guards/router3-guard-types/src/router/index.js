import VueRouter from 'vue-router'
import { guardLog } from '../guardLog'
import HomeView from '../views/HomeView.vue'
import GuardedView from '../views/GuardedView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/guarded',
    name: 'guarded',
    component: GuardedView,
    beforeEnter(to, from, next) {
      guardLog.push('route:beforeEnter ' + from.path + ' -> ' + to.path)
      next()
    },
  },
]

const router = new VueRouter({
  mode: 'history',
  routes,
})

// TODO: 补全全局前置守卫：把 'global:beforeEach ' + from.fullPath + ' -> ' + to.fullPath
// 追加到 guardLog，并调用 next() 放行。
router.beforeEach((to, from, next) => {
  next()
})

router.afterEach((to) => {
  guardLog.push('global:afterEach ' + to.path)
})

export default router
