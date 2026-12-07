import { createRouter, createWebHistory } from 'vue-router'
import { useCollectionsStore } from '../stores/collections'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('../pages/HomeView.vue'),
    meta: { title: '请求工作台' },
  },
  {
    path: '/collections',
    name: 'collections',
    component: () => import('../pages/CollectionsView.vue'),
    meta: { title: '集合' },
  },
  {
    path: '/collections/:collectionId',
    name: 'collection-detail',
    component: () => import('../pages/CollectionDetailView.vue'),
    props: true,
    meta: { title: '集合详情' },
    // 路由级守卫：集合不存在时直接回列表，不把空页面渲染出来。
    beforeEnter: (to) => {
      const collections = useCollectionsStore()
      if (!collections.byId(String(to.params.collectionId))) {
        return { name: 'collections' }
      }
    },
  },
  {
    path: '/collections/:collectionId/requests/:requestId',
    name: 'request-detail',
    component: () => import('../pages/RequestDetailView.vue'),
    props: true,
    meta: { title: '请求详情' },
  },
  {
    path: '/history',
    name: 'history',
    component: () => import('../pages/HistoryView.vue'),
    meta: { title: '历史' },
  },
  {
    path: '/environments',
    name: 'environments',
    component: () => import('../pages/EnvironmentsView.vue'),
    meta: { title: '环境变量' },
  },
  {
    path: '/settings',
    component: () => import('../pages/SettingsView.vue'),
    children: [
      { path: '', redirect: { name: 'settings-general' } },
      {
        path: 'general',
        name: 'settings-general',
        component: () => import('../pages/SettingsGeneralView.vue'),
        meta: { title: '通用设置' },
      },
      {
        path: 'data',
        name: 'settings-data',
        component: () => import('../pages/SettingsDataView.vue'),
        meta: { title: '数据设置' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../pages/NotFoundView.vue'),
    meta: { title: '页面不存在' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  // 前进/后退时回到顶部；hash 导航保留定位能力。
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  // 全局守卫处理“跨页面数据校验”。
  // 这不是登录鉴权，而是确认集合和请求仍然存在。
  if (to.name === 'request-detail') {
    const collections = useCollectionsStore()
    const collection = collections.byId(String(to.params.collectionId))
    if (!collection) return { name: 'collections' }
    if (!collection.requests.some((item) => item.id === to.params.requestId)) {
      return { name: 'collection-detail', params: { collectionId: to.params.collectionId } }
    }
  }
  return true
})

router.afterEach((to) => {
  // meta 是路由的静态信息，适合放标题、是否需要登录等标记。
  document.title = `${to.meta.title || 'API 调试台'} · API 调试台`
})

export default router
