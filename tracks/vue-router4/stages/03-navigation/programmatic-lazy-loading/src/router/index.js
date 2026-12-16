import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
// TODO: 删掉这行静态 import，改成路由记录里的动态 import
import AboutView from '../views/AboutView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/about',
    name: 'about',
    // TODO: 改成 () => import('../views/AboutView.vue') 实现懒加载
    component: AboutView,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
