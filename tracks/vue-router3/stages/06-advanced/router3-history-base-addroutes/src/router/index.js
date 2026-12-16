import VueRouter from 'vue-router'
import HomeView from '../views/HomeView.vue'

// 注意：通配 404 不要提前写死在静态路由里；
// 否则 addRoutes 追加的 /reports 会先被 * 匹配走。
const routes = [
  { path: '/', name: 'home', component: HomeView },
]

const router = new VueRouter({
  mode: 'history',
  base: '/',
  routes,
})

export default router
