import VueRouter from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ProfileView from '../views/ProfileView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    // TODO: 给首页增加 alias: '/legacy'，让同一组件也能从 /legacy 访问。
  },
  {
    path: '/profile/:id',
    name: 'profile',
    component: ProfileView,
    // TODO: 设置 props: true，并把 meta 设为 { title: '资料' }。
  },
  // TODO: 增加 { path: '/old', redirect: '/' } 之类的重定向记录。
  { path: '*', name: 'not-found', component: NotFoundView },
]

const router = new VueRouter({
  mode: 'history',
  routes,
})

export default router
