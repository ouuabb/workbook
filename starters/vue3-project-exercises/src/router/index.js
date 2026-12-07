import { createRouter, createWebHistory } from 'vue-router'

// TODO 阶段 10：读懂路由表后，补全局守卫、路由独享守卫和 scrollBehavior。
// 路由表现在已经给出，页面路径和参数名不要改，否则练习校验会对不上。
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
    // TODO 阶段 10：beforeEnter 检查集合是否存在；不存在回集合列表。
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
  scrollBehavior() {
    // TODO 阶段 10：有 savedPosition 时恢复；有 hash 时滚动到锚点；默认回顶部。
  },
})

// TODO 阶段 10：router.beforeEach 检查请求是否存在，并设置 document.title。
// TODO 阶段 10：router.afterEach 用 to.meta.title 设置标题。

export default router
