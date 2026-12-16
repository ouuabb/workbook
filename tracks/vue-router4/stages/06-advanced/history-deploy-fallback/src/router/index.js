import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import NewView from '../views/NewView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/new',
    name: 'new',
    component: NewView,
    // TODO: 增加 alias: ['/old', '/legacy']
  },
  {
    path: '/go',
    name: 'go',
    // TODO: 改成 redirect: '/new'，并移除 component
    component: NewView,
  },
  // TODO: 在末尾添加 catch-all 404 记录：
  // { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
