import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import UserView from '../views/UserView.vue'
import UserPostsView from '../views/UserPostsView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/users/:id',
    name: 'user',
    component: UserView,
    children: [
      // TODO: 在这里添加子路由 posts（与 /users/:id/posts 匹配）
      // 提示：{ path: 'posts', name: 'user-posts', component: UserPostsView }
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
