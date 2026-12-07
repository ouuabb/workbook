import { createRouter, createWebHistory } from 'vue-router'
import { useSessionStore } from '../stores/session.js'

/**
 * 路由表。
 *
 * 页面全部懒加载，首屏只下载当前页面。
 * /settings 使用嵌套路由，父页面只负责 tabs 和 RouterView。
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
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
})

/**
 * 全局前置守卫。
 *
 * 没有名字时，除公开页外都重定向到 /welcome，并保存原地址。
 * 已登录访问欢迎页时回首页，避免重复填写。
 */
router.beforeEach((to) => {
  const session = useSessionStore()

  if (!to.meta.public && !session.hasName) {
    return {
      name: 'welcome',
      query: { redirect: to.fullPath },
    }
  }

  if (to.name === 'welcome' && session.hasName) {
    return { name: 'home' }
  }

  return true
})

// afterEach 在导航完成后执行，适合改标题、上报等收尾工作。
router.afterEach((to) => {
  document.title = `${to.meta.title || '阅读清单'} · 阅读清单`
})

export default router
