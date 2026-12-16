import { ref } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import AdminView from '../views/AdminView.vue'

export const currentRole = ref('guest')

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/login', name: 'login', component: LoginView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// TODO: 用 router.addRoute 动态添加管理员路由：
// { path: '/admin', name: 'admin', component: AdminView, meta: { requiresAuth: true, role: 'admin' } }
export function addAdminRoute() {}

// TODO: 用 router.removeRoute('admin') 移除管理员路由
export function removeAdminRoute() {}

// TODO: 注册 router.beforeEach((to, from, next) => { ... }) 做权限检查：
// 当 to.meta.requiresAuth 为真且 currentRole.value !== to.meta.role 时，
// next({ name: 'login', query: { redirect: to.fullPath } })，否则 next()

export default router
