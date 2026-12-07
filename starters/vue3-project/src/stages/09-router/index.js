/**
 * 阶段 09-router · 路由与守卫
 *
 * 本文件职责：路由表：7 类页面、动态/嵌套路由、懒加载、三类守卫、meta、scroll、404。
 * 本阶段目标：把动态路由、嵌套路由、懒加载、三类守卫、meta、scroll 和 404 串起来。
 * 关键知识点：动态路由、嵌套路由、beforeEnter、beforeEach、afterEach、scrollBehavior、404
 * 阅读顺序：index.js → NotFoundView.vue
 *
 * 对应 zx 笔记：暂无 Router 专题笔记，参考 Vue Router 官方文档。
 * 官方文档：https://router.vuejs.org/zh/guide/
 *
 * 阅读提示：先看下面“一个路由对象到底在配什么”，再逐条读 routes。
 * 不要只记字段名；要知道每个字段在运行时会被谁读取。
 */

import { createRouter, createWebHistory } from 'vue-router'
import { useCollectionsStore } from '../03-collections/collections.js'

/*
 * ============================================================
 * 先看一个最小路由对象
 * ============================================================
 *
 * const AboutView = () => import('./AboutView.vue')
 *
 * const aboutRoute = {
 *   path: '/about',
 *   name: 'about',
 *   component: AboutView,
 * }
 *
 * // 把路由对象交给 createRouter，路由表才有意义
 * const router = createRouter({
 *   history: createWebHistory(),
 *   routes: [aboutRoute],
 * })
 *
 * 浏览器访问 /about 时，Vue Router 会做这几件事：
 *
 * 1. 用当前地址 /about 去匹配 aboutRoute.path；
 * 2. 匹配成功后，找到 aboutRoute.component；
 * 3. 把该组件渲染到最近的 <RouterView /> 所在位置；
 * 4. 如果路径里写了动态段（例如 /users/:id），
 *    匹配结果会把 id 放进 route.params；
 * 5. name、meta、props 这些字段不会改变匹配结果，
 *    它们分别服务于“代码跳转、静态信息、页面参数”。
 *
 * 所以一个路由对象首先是“地址和组件的对应关系”；
 * 守卫、meta、props 都是在这个对应关系上附加的能力。
 *
 * ------------------------------------------------------------
 * 一个路由对象到底在配什么
 * ------------------------------------------------------------
 *
 * 下面 routes 里的每一个对象，都是一条“路由记录”（route record）。
 * 它至少要有 path 和 component；如果是重定向，则用 redirect 代替 component。
 *
 * path
 * - 静态路径：'/collections'
 * - 动态路径：'/collections/:collectionId'，冒号后的 collectionId 是参数名
 * - 通配路径：'/:pathMatch(.*)*'，匹配所有没命中的地址，通常放最后做 404
 *
 * name
 * - 这条路由的唯一名字。
 * - 代码里用 router.push({ name: 'collection-detail', params: { ... } }) 跳转。
 * - name 改了，所有按名字跳转的地方都会失效；它比 path 更适合做“代码里的地址”。
 *
 * component
 * - 这条路由要渲染的组件。
 * - 直接 import 会打进主包；这里用 () => import(...) 做懒加载。
 * - 懒加载返回的是一个 Promise，路由切换时才下载对应 JS。
 *
 * props
 * - props: true 时，route.params 会作为 props 传给页面组件。
 * - 以集合详情为例，页面可以直接 defineProps({ collectionId: String })。
 * - 不开 props 也能用 useRoute().params 读；props 只是让页面少依赖路由对象。
 *
 * meta
 * - 路由的静态信息，不参与路径匹配。
 * - 这里放 title；afterEach 统一读取，设置 document.title。
 * - 也可以放 requiresAuth 之类的标记，再由全局守卫读取。
 *
 * beforeEnter
 * - 路由独享守卫，只在进入这一条路由时执行。
 * - 它不负责渲染，只负责“放行、重定向或取消”。
 * - 返回 true / undefined 放行；返回路由地址重定向；返回 false 取消。
 *
 * children
 * - 嵌套路由。父组件必须包含 <RouterView />，子路由才有位置渲染。
 * - 子路由的 path 不要以 / 开头；否则会被当成绝对路径，而不是父路由的子路径。
 *
 * redirect
 * - 进入父路由时自动跳到另一个地址。
 * - 这里 '/settings' 本身没有页面，进入后跳到 '/settings/general'。
 *
 * 匹配顺序
 * - Vue Router 不是“谁性能好谁先匹配”，而是按路由表的优先级和顺序匹配。
 * - 具体路径优先于动态路径，通配路径放最后，避免把正常地址吃掉。
 */

const routes = [
  {
    // 根路径，浏览器地址是 /
    path: '/',
    // 唯一名称；代码里可以用 { name: 'home' } 跳转
    name: 'home',
    // 懒加载：切换到首页时才下载 HomeView 的 JS
    component: () => import('../02-workbench/HomeView.vue'),
    // 静态元信息，afterEach 会读 title
    meta: { title: '请求工作台' },
  },
  {
    path: '/collections',
    name: 'collections',
    component: () => import('../03-collections/CollectionsView.vue'),
    meta: { title: '集合' },
  },
  {
    // 冒号后面的 collectionId 是动态参数
    // 访问 /collections/c-1 时，to.params.collectionId 就是 'c-1'
    path: '/collections/:collectionId',
    name: 'collection-detail',
    component: () => import('../03-collections/CollectionDetailView.vue'),
    // 把 params 作为 props 传给页面，页面不用自己读 useRoute
    props: true,
    meta: { title: '集合详情' },
    // 路由独享守卫：集合不存在时直接回列表，不把空页面渲染出来
    beforeEnter: (to) => {
      const collections = useCollectionsStore()
      if (!collections.byId(String(to.params.collectionId))) {
        return { name: 'collections' }
      }
    },
  },
  {
    // 两个动态参数：collectionId 和 requestId
    // 这里没有 props: true 以外的东西；页面用 props 收两个 id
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
    // 父路由：只负责布局，本身没有独立页面
    path: '/settings',
    component: () => import('../08-settings/SettingsView.vue'),
    children: [
      {
        // 空路径子路由：访问 /settings 时自动跳到 general
        path: '',
        redirect: { name: 'settings-general' },
      },
      {
        // 完整地址是 /settings/general
        // 注意：子路由 path 不要写成 '/settings/general'
        path: 'general',
        name: 'settings-general',
        component: () => import('../08-settings/SettingsGeneralView.vue'),
        meta: { title: '通用设置' },
      },
      {
        // 完整地址是 /settings/data
        path: 'data',
        name: 'settings-data',
        component: () => import('../08-settings/SettingsDataView.vue'),
        meta: { title: '数据设置' },
      },
    ],
  },
  {
    // 通配路由：上面都没匹配到的地址，最后落到这里
    // :pathMatch(.*)* 会把剩余路径收集到 params.pathMatch
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('./NotFoundView.vue'),
    meta: { title: '页面不存在' },
  },
]

/*
 * createRouter 是路由实例的入口。
 *
 * history
 * - createWebHistory() 使用 HTML5 History，地址没有 #。
 * - 如果换成 createWebHashHistory()，地址会变成 /#/collections。
 * - History 模式部署到静态服务器时，需要把未知路径回退到 index.html；
 *   本地 Vite dev server 已经处理了这件事。
 *
 * routes
 * - 上面定义的路由表。
 *
 * scrollBehavior
 * - 路由切换后控制滚动位置。
 * - savedPosition：浏览器前进/后退时恢复原来的滚动位置。
 * - to.hash：有 #section 时滚动到锚点。
 * - 默认回顶部。
 */
const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    // 浏览器前进/后退：恢复离开时的位置
    if (savedPosition) return savedPosition
    // 带 #锚点：滚动到对应元素
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    // 普通跳转：回到页面顶部
    return { top: 0 }
  },
})

/**
 * 三类守卫在这里各管什么：
 *
 * 1. beforeEnter：只守一条路由，检查集合是否存在（写在上面集合详情里）。
 * 2. beforeEach：每次跳转都跑，这里检查“请求详情”的两个 id 是否仍有效。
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
  // to 是“即将进入的目标路由”
  // to.name 是目标路由的名字；to.params 是动态参数
  if (to.name === 'request-detail') {
    const collections = useCollectionsStore()
    const collection = collections.byId(String(to.params.collectionId))

    // 集合被删了：回集合列表
    if (!collection) return { name: 'collections' }

    // 请求被删了：回这个集合的详情页
    if (!collection.requests.some((item) => item.id === to.params.requestId)) {
      return { name: 'collection-detail', params: { collectionId: to.params.collectionId } }
    }
  }

  // 校验通过，放行
  return true
})

router.afterEach((to) => {
  // afterEach 在导航确认后执行，适合做标题、埋点、结束进度条
  // meta 是路由的静态信息，适合放标题、是否需要登录等标记
  document.title = `${to.meta.title || 'API 调试台'} · API 调试台`
})

export default router
