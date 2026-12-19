import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import GuideView from '../views/GuideView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView, meta: { title: '首页' } },
  { path: '/guide', name: 'guide', component: GuideView, meta: { title: '指南' } },
  // TODO: 在路由表末尾添加 404 兜底路由：
  // { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView, meta: { title: '页面不存在' } }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// TODO: 用 router.afterEach 读取 to.meta.title 并写入 document.title
// 格式示例：(to.meta.title ?? '默认标题') + ' · Router 练习'

export default router
