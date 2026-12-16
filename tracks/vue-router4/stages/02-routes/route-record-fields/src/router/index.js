import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import NewView from '../views/NewView.vue'
import UserView from '../views/UserView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/new',
    name: 'new',
    component: NewView,
    // TODO: 增加 alias: '/old'，让旧地址也能打开 NewView，且地址栏保持 /old
  },
  {
    path: '/go',
    name: 'go',
    // TODO: 改成 redirect: '/new'，并移除不需要的 component
    component: NewView,
  },
  {
    path: '/user/:id',
    name: 'user',
    component: UserView,
    // TODO: 增加 props: true，让 id 作为 props 传给 UserView
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
