import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import GuideView from '../views/GuideView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/guide', name: 'guide', component: GuideView },
]

// TODO: 现在用的是 hash 模式作为占位，请改成 history 模式。
// 提示：replace 成 createWebHistory(import.meta.env.BASE_URL)
const history = createWebHashHistory()

const router = createRouter({
  history,
  routes,
})

export default router
