import { ref } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import SecretView from '../views/SecretView.vue'
import LoginView from '../views/LoginView.vue'

export const loggedIn = ref(false)

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/login', name: 'login', component: LoginView },
  { path: '/secret', name: 'secret', component: SecretView, meta: { requiresAuth: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// TODO: 补全全局前置守卫，实现未登录拦截：
// 如果 to.meta.requiresAuth 为真且 loggedIn.value 为假，
// 用 next({ name: 'login', query: { redirect: to.fullPath } }) 重定向；否则 next()。

export default router
