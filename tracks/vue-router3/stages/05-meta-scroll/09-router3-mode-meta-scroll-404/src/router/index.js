import VueRouter from 'vue-router'
import HomeView from '../views/HomeView.vue'
import GuideView from '../views/GuideView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView, meta: { title: '首页' } },
  { path: '/guide', name: 'guide', component: GuideView, meta: { title: '指南' } },
  // TODO: 在路由表末尾添加通配路由 path: '*'，
  // name 为 not-found，组件为 NotFoundView，meta.title 为 '页面不存在'。
]

const router = new VueRouter({
  mode: 'history',
  scrollBehavior() {
    return { x: 0, y: 0 }
  },
  routes,
})

router.afterEach((to) => {
  document.title = (to.meta.title || 'Vue Router 3 练习') + ' · Vue Router 3 练习'
})

export default router
