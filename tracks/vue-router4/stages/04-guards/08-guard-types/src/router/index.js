import { reactive } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import AboutView from '../views/AboutView.vue'

export const guardLog = reactive([])

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/about', name: 'about', component: AboutView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// TODO: 注册三个全局守卫，每次导航按顺序往 guardLog 追加字符串：
// router.beforeEach((to) => { guardLog.push('beforeEach -> ' + to.path) })
// router.beforeResolve((to) => { guardLog.push('beforeResolve -> ' + to.path) })
// router.afterEach((to) => { guardLog.push('afterEach -> ' + to.path) })

export default router
