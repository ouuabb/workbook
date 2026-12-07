/**
 * 阶段 09-router · 路由与守卫
 *
 * 本文件职责：路由表：7 类页面、动态/嵌套路由、懒加载、三类守卫、meta、scroll、404。
 * 本阶段目标：把动态路由、嵌套路由、懒加载、三类守卫、meta、scroll 和 404 串起来。
 * 关键知识点：动态路由、嵌套路由、beforeEnter、beforeEach、afterEach、scrollBehavior、404
 * 阅读顺序：index.js → NotFoundView.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。
 */

/*
 * 知识卡片（会重复出现）
 *
 * 动态路由参数写在冒号后面，参数变化不会自动重建组件。
 * beforeEach 是全局守卫；beforeEnter 是路由独享守卫；onBeforeRouteLeave 在组件内。
 * 返回 false 取消导航，返回路由地址表示重定向。
 * meta 放标题等静态信息；afterEach 统一改 document.title。
 */

import { createRouter, createWebHistory } from 'vue-router'

// TODO 阶段 10：读懂路由表后，补全局守卫、路由独享守卫和 scrollBehavior。
// 路由表现在已经给出，页面路径和参数名不要改，否则练习校验会对不上。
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
    // TODO 阶段 10：beforeEnter 检查集合是否存在；不存在回集合列表。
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
  scrollBehavior() {
    // TODO 阶段 10：有 savedPosition 时恢复；有 hash 时滚动到锚点；默认回顶部。
  },
})

// TODO 阶段 10：router.beforeEach 检查请求是否存在，并设置 document.title。
// TODO 阶段 10：router.afterEach 用 to.meta.title 设置标题。

export default router
