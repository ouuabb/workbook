import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import MainView from '../views/MainView.vue'
import SidebarView from '../views/SidebarView.vue'
import DashboardView from '../views/DashboardView.vue'
import ProfileView from '../views/ProfileView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/layout',
    name: 'layout',
    // TODO: 把这里改成命名视图：
    // components: { default: MainView, sidebar: SidebarView }
    component: MainView,
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardView,
    meta: { title: '面板', requiresAuth: false },
    children: [
      {
        path: 'profile',
        name: 'profile',
        component: ProfileView,
        meta: { title: '个人资料' },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
