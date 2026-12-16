import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import AboutView from '../views/AboutView.vue'

// 路由表：每一条记录把路径映射到一个组件
const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/about', name: 'about', component: AboutView },
]

// TODO: 把上面的 routes 传给 createRouter 的 routes 选项。
// 现在 routes 是空数组，所以任何地址都匹配不到组件。
const router = createRouter({
  history: createWebHistory(),
  routes: [],
})

export default router
