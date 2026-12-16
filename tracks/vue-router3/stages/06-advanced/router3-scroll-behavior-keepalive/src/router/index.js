import VueRouter from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LongView from '../views/LongView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/long', name: 'long', component: LongView },
]

const router = new VueRouter({
  mode: 'history',
  scrollBehavior(to, from, savedPosition) {
    // TODO: 1) savedPosition 存在时返回它；2) to.hash 存在时返回 selector + offset；
    // 3) 其他情况返回 { x: 0, y: 0 }。
    // 当前占位什么都不做。
    return false
  },
  routes,
})

export default router
