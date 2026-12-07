import { createRouter, createWebHistory } from 'vue-router'
import { useSessionStore } from '../stores/session.js'

/**
 * TODO 阶段 01、08：补全路由守卫和路由配置。
 *
 * 现有路由可以运行，但：
 * - 没有登录守卫，直接打开 / 也能看首页。
 * - 页面已经懒加载，保留。
 * - 嵌套路由和 404 已给出，检查它们是否完整。
 */
const routes = [
  {
    path: '/welcome',
    name: 'welcome',
    component: () => import('../pages/WelcomePage.vue'),
    meta: { public: true, title: '开始' },
  },
  {
    path: '/',
    name: 'home',
    component: () => import('../pages/HomePage.vue'),
    meta: { title: '首页' },
  },
  {
    path: '/books',
    name: 'books',
    component: () => import('../pages/BooksPage.vue'),
    meta: { title: '书单' },
  },
  {
    path: '/books/:id',
    name: 'book-detail',
    component: () => import('../pages/BookDetailPage.vue'),
    props: true,
    meta: { title: '书目详情' },
  },
  {
    path: '/stats',
    name: 'stats',
    component: () => import('../pages/StatsPage.vue'),
    meta: { title: '统计' },
  },
  {
    path: '/settings',
    component: () => import('../pages/SettingsPage.vue'),
    meta: { title: '设置' },
    children: [
      {
        path: '',
        redirect: { name: 'settings-profile' },
      },
      {
        path: 'profile',
        name: 'settings-profile',
        component: () => import('../pages/settings/ProfilePane.vue'),
        meta: { title: '读者资料' },
      },
      {
        path: 'appearance',
        name: 'settings-appearance',
        component: () => import('../pages/settings/AppearancePane.vue'),
        meta: { title: '显示设置' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../pages/NotFoundPage.vue'),
    meta: { public: true, title: '页面不存在' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    // TODO：有 savedPosition 时恢复，其余情况回到顶部。
    return { top: 0 }
  },
})

router.beforeEach(() => {
  // TODO：没有名字时跳到 /welcome，并记录 redirect。
  // 已登录访问 /welcome 时回首页。
  const session = useSessionStore()
  void session
  return true
})

router.afterEach((to) => {
  document.title = `${to.meta.title || '阅读清单'} · 阅读清单`
})

export default router
