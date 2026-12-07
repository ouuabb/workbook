/**
 * 阶段 09-router · 路由与守卫
 *
 * 本文件职责：路由表：7 类页面、动态/嵌套路由、懒加载、三类守卫、meta、scroll、404。
 * 本阶段目标：把动态路由、嵌套路由、懒加载、三类守卫、meta、scroll 和 404 串起来。
 * 关键知识点：动态路由、嵌套路由、beforeEnter、beforeEach、afterEach、scrollBehavior、404
 * 阅读顺序：index.js → NotFoundView.vue
 *
 * 阅读提示：先看阶段 README，再顺着本文件的注释和数据流读；不要只看最后的模板。
 */

import { createRouter, createWebHistory } from 'vue-router'
import { useCollectionsStore } from '../03-collections/collections.js'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('../02-workbench/HomeView.vue'),
    meta: { title: '请求工作台' },
  },
  {
    path: '/collections',
    name: 'collections',
    component: () => import('../03-collections/CollectionsView.vue'),
    meta: { title: '集合' },
  },
  {
    path: '/collections/:collectionId',
    name: 'collection-detail',
    component: () => import('../03-collections/CollectionDetailView.vue'),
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
    component: () => import('../04-detail/RequestDetailView.vue'),
    props: true,
    meta: { title: '请求详情' },
  },
  {
    path: '/history',
    name: 'history',
    component: () => import('../05-history/HistoryView.vue'),
    meta: { title: '历史' },
  },
  {
    path: '/environments',
    name: 'environments',
    component: () => import('../06-environments/EnvironmentsView.vue'),
    meta: { title: '环境变量' },
  },
  {
    path: '/settings',
    component: () => import('../08-settings/SettingsView.vue'),
    children: [
      { path: '', redirect: { name: 'settings-general' } },
      {
        path: 'general',
        name: 'settings-general',
        component: () => import('../08-settings/SettingsGeneralView.vue'),
        meta: { title: '通用设置' },
      },
      {
        path: 'data',
        name: 'settings-data',
        component: () => import('../08-settings/SettingsDataView.vue'),
        meta: { title: '数据设置' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('./NotFoundView.vue'),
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

/**
 * 三类守卫在这里各管什么：
 *
 * 1. beforeEnter：只守一条路由，检查集合是否存在；
 * 2. beforeEach：每次跳转都跑，这里检查“请求详情”的两个 id 是否仍有效；
 * 3. onBeforeRouteLeave：不在本文件，放在 RequestDetailView 里，
 *    只在“有未保存修改”时询问用户。
 *
 * 守卫的返回值：
 * - true / undefined：放行；
 * - 路由地址：重定向；
 * - false：取消导航。
 *
 * 注意：这里不是登录鉴权，而是“数据还在不在”的存在性校验。
 */
router.beforeEach((to) => {
  // 全局守卫处理“跨页面数据校验”。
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
