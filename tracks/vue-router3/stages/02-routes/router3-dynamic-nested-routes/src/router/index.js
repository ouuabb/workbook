import VueRouter from 'vue-router'
import HomeView from '../views/HomeView.vue'
import UserView from '../views/UserView.vue'
import UserPostsView from '../views/UserPostsView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/users/:id',
    name: 'user',
    component: UserView,
    props: true,
    children: [
      // TODO: 在这里添加子路由 posts（完整地址应为 /users/:id/posts）。
      // 子路由的 path 写相对路径，不要加前导斜杠。
    ],
  },
]

const router = new VueRouter({
  mode: 'history',
  routes,
})

export default router
