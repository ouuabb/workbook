import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LongView from '../views/LongView.vue'

// TODO: 实现三段式滚动行为：
// 1) savedPosition 存在 -> 返回 savedPosition（浏览器前进/后退恢复位置）
// 2) to.hash 存在 -> 返回 { el: to.hash, behavior: 'smooth' }（页内锚点）
// 3) 其它情况 -> 返回 { top: 0 }（普通前进回顶部）
export function scrollBehavior(to, from, savedPosition) {
  return false
}

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/long', name: 'long', component: LongView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior,
})

export default router
