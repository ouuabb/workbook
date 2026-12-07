/**
 * 阶段 09-router · 路由与守卫
 *
 * 本文件职责：路由表：7 类页面、动态/嵌套路由、懒加载、三类守卫、meta、scroll、404。
 * 本阶段目标：把动态路由、嵌套路由、懒加载、三类守卫、meta、scroll 和 404 串起来。
 * 关键知识点：动态路由、嵌套路由、beforeEnter、beforeEach、afterEach、scrollBehavior、404
 * 阅读顺序：index.js → NotFoundView.vue
 *
 * 练习版：路由表完整保留；beforeEnter / beforeEach / afterEach / scrollBehavior 留成 TODO。
 * 卡住 20 分钟再对照参考版：starters/vue3-project/src/stages/09-router/index.js
 */

/*
 * 知识卡片（会重复出现）
 *
 * 动态路由参数写在冒号后面，参数变化不会自动重建组件。
 * beforeEach 是全局守卫；beforeEnter 是路由独享守卫；onBeforeRouteLeave 在组件内。
 * 返回 false 取消导航，返回路由地址表示重定向。
 * meta 放标题等静态信息；afterEach 统一改 document.title。
 */

/*
 * ────────────────────────────────────────────────────────────
 * 练习指导 · 阶段 09（字段含义 / 你要补什么 / 验收 / 常见错误）
 * ────────────────────────────────────────────────────────────
 * 本文件练什么：读懂一条路由记录由哪些字段组成，并把“存在性校验 + 标题 + 滚动”接到导航流程上。
 *
 * 一个路由对象在配什么（按运行时读取它的角色记）：
 *   path       地址匹配规则。静态 '/collections'；动态 '/collections/:collectionId'；
 *              通配 '/:pathMatch(.*)*' 放最后。冒号段会被放进 route.params。
 *   name       路由唯一名。代码跳转优先用 name（路径改了代码不用改）；
 *              name 重复或改名，会让所有 { name: ... } 跳转失效。
 *   component  匹配后渲染的组件；() => import(...) 表示切换时才下载这个 chunk。
 *   props      true 时把 route.params 作为 props 传给页面；
 *              页面因此可以不 import useRoute，测试时也更容易传假数据。
 *   meta       路由静态信息，不参与匹配；这里放 title，给 afterEach 读。
 *              也可放 requiresAuth 之类标记，再由全局守卫读。
 *   children   嵌套路由。父组件模板里必须有一个 <RouterView /> 作为出口；
 *              子 path 不要以 / 开头（会被当成绝对路径）。
 *   redirect   进入时改去另一个地址；这里 /settings 没有独立页面，空子路由重定向到 general。
 *   beforeEnter 路由独享守卫：只在进入这一条路由时执行；不负责渲染，只负责放行/重定向/取消。
 *
 * 三个守卫的触发时机与返回值：
 *   beforeEach(to, from)          每次导航开始前；返回 false 取消，返回路由地址重定向，
 *                                 返回 true / undefined 放行。
 *   beforeEnter(to, from)         只在进入本路由前；返回值含义同上。
 *   onBeforeRouteLeave(to, from)  写在组件内（阶段 04 的 RequestDetailView），离开该组件时；
 *                                 返回值含义同上。
 *   afterEach(to, from)           导航已确认后；没有返回值，适合改标题、埋点。
 *
 * 本阶段要补的 4 个位置：
 *   1. collection-detail 的 beforeEnter：
 *        用 useCollectionsStore().byId(String(to.params.collectionId)) 判断；
 *        不存在 → return { name: 'collections' }（回列表，不渲染空详情）。
 *   2. router.beforeEach：
 *        只在 to.name === 'request-detail' 时检查：
 *        - 集合不存在 → return { name: 'collections' }；
 *        - 请求不在该集合里 → return { name: 'collection-detail',
 *          params: { collectionId: to.params.collectionId } }；
 *        - 都通过 → return true。
 *        注意：本阶段只做“数据还在不在”，不是登录鉴权。
 *   3. router.afterEach：
 *        document.title = `${to.meta.title || 'API 调试台'} · API 调试台`。
 *        标题只在这里设一次，不要和 beforeEach 里重复设。
 *   4. scrollBehavior(to, from, savedPosition)：
 *        savedPosition 存在 → return savedPosition（前进/后退恢复位置）；
 *        to.hash 存在 → return { el: to.hash, behavior: 'smooth' }（锚点）；
 *        否则 → return { top: 0 }（回顶部）。
 *
 * 验收（可逐条操作）：
 *   - 地址栏输入 /collections/不存在的id → 被重定向到 /collections，控制台无报错；
 *   - 在请求详情页删掉集合（另开标签页也行）再刷新 → 被送回集合列表；
 *   - 每个页面切换后浏览器标签标题都是“页面名 · API 调试台”；
 *   - 长页面滚到底 → 点导航到新页面回到顶部；浏览器后退 → 回到原来的滚动位置；
 *   - 直接访问 /settings → 地址变成 /settings/general，且设置页只渲染一次外层布局。
 *
 * 常见错误：
 *   - 守卫里用 useCollectionsStore() 却没在 main.js 先 app.use(pinia)（会报 no active Pinia）；
 *   - beforeEnter 写成异步函数却忘了 return，等于放行；
 *   - 用 return false 当“重定向”，页面停在原地；
 *   - children 的 path 写成 '/settings/general'，实际地址变成 /settings/settings/general；
 *   - scrollBehavior 返回 { top: 0 } 之外还返回 true / 字符串，控制台告警。
 * ────────────────────────────────────────────────────────────
 */

import { createRouter, createWebHistory } from 'vue-router'

// 路由表现在已经给出，页面路径和参数名不要改，否则练习校验会对不上。
const routes = [
  {
    // 静态路径：浏览器地址是 /
    path: '/',
    // 代码里用 { name: 'home' } 跳转，比手写 '/' 稳
    name: 'home',
    // 懒加载：切换到首页时才下载 HomeView 的 chunk
    component: () => import('../02-workbench/HomeView.vue'),
    // afterEach 会读 meta.title 改 document.title
    meta: { title: '请求工作台' },
  },
  {
    path: '/collections',
    name: 'collections',
    component: () => import('../03-collections/CollectionsView.vue'),
    meta: { title: '集合' },
  },
  {
    // 动态段：访问 /collections/c-1 时，to.params.collectionId === 'c-1'
    path: '/collections/:collectionId',
    name: 'collection-detail',
    component: () => import('../03-collections/CollectionDetailView.vue'),
    // 把 params 当 props 传给页面，页面不用自己 useRoute
    props: true,
    meta: { title: '集合详情' },
    // TODO 阶段 09：补 beforeEnter。
    // 输入：to.params.collectionId（字符串）；输出：undefined（放行）或 { name: 'collections' }。
    // 用 useCollectionsStore().byId(...) 判断集合是否还存在。
    // 记得在文件顶部 import { useCollectionsStore } from '../03-collections/collections.js'。
  },
  {
    // 两个动态段：collectionId 与 requestId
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
    // 父路由只负责布局，本身没有独立页面；SettingsView 里有 <RouterView /> 出口
    path: '/settings',
    component: () => import('../08-settings/SettingsView.vue'),
    children: [
      // 空路径子路由：访问 /settings 时自动跳到 general
      { path: '', redirect: { name: 'settings-general' } },
      {
        // 子路由不要以 / 开头；完整地址是 /settings/general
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
    // 通配路由：上面都没匹配到的地址落到这里，必须放最后
    // :pathMatch(.*)* 会把剩余路径收进 route.params.pathMatch
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('./NotFoundView.vue'),
    meta: { title: '页面不存在' },
  },
]

const router = createRouter({
  // History 模式：地址没有 #；部署到静态服务器时需要把未知路径回退到 index.html
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // TODO 阶段 09：
    // - savedPosition 是浏览器前进/后退时记录的滚动位置，存在就 return 它；
    // - to.hash 是目标地址的 #锚点，存在就 return { el: to.hash, behavior: 'smooth' }；
    // - 其他情况 return { top: 0 }。
    // 三个分支的优先级：先 savedPosition，再 hash，最后回顶部。
  },
})

// TODO 阶段 09：全局前置守卫。
// 输入：to（目标路由）、from（来源路由）；输出：true / undefined（放行）、
//       false（取消）、路由地址对象（重定向）。
// 只处理 to.name === 'request-detail'：集合不存在回 collections；
// 请求不在该集合里回 collection-detail（带上 collectionId）；其余放行。
// 骨架（取消注释后补全）：
// router.beforeEach((to, from) => {
//   ...
// })

// TODO 阶段 09：全局后置钩子，只负责 document.title。
// 输入：to；无返回值。模板：`${to.meta.title || 'API 调试台'} · API 调试台`。
// 骨架（取消注释后补全）：
// router.afterEach((to) => {
//   ...
// })

export default router
