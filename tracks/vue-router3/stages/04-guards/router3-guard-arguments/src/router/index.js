import VueRouter from 'vue-router'
import HomeView from '../views/HomeView.vue'
import PrivateView from '../views/PrivateView.vue'
import DeniedView from '../views/DeniedView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/private',
    name: 'private',
    component: PrivateView,
    beforeEnter(to, from, next) {
      // TODO: 根据 to.query.allow 决定 next() / next(false) / next({ path: '/denied', query: { from: to.fullPath } })。
      // 当前占位无条件放行，完成 TODO 后替换下面这一行。
      next()
    },
  },
  { path: '/denied', name: 'denied', component: DeniedView },
]

const router = new VueRouter({
  mode: 'history',
  routes,
})

export default router
