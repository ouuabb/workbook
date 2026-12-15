/*
 * 本文件教什么：
 *   Vue Router 3 的核心用法：history 模式、命名路由、嵌套路由、动态参数、通配 404、懒加载、三类守卫。
 * API / 语法最小用法：
 *   new VueRouter({ mode: 'history', routes: [{ path: '/x/:id', component, meta, beforeEnter }] })
 *   router.beforeEach((to, from, next) => { ... next() })
 *   router.afterEach((to) => { ... })
 * 在数据流里起什么作用：
 *   地址栏 → 路由匹配 → 守卫（权限/存在性校验）→ 渲染对应视图；
 *   meta.title 供全局前置守卫写 document.title，meta 是“路由自带的静态元数据”载体。
 * 常见错误：
 *   1. `mode: 'history'` 部署后刷新 404：服务器没配置 index.html 回退（Vite dev 已内置，生产需要 Nginx try_files）；
 *   2. 通配路由写在具体路由之前：`*` 会抢先匹配，详情页永远进不去（本文件把它放最后）；
 *   3. beforeEach 里忘记调用 next()：页面卡住不跳转且无报错；
 *   4. 守卫里用 this.$store：守卫是普通函数，没有组件 this，本文件直接 import store。
 * 相关文件：
 *   src/main.js（注入 router）、src/store/index.js（守卫里校验数据）、src/views/NotFoundView.vue。
 * 阅读顺序：
 *   src/views/CollectionsView.vue → 本文件 → src/views/CollectionDetailView.vue。
 */

import Vue from 'vue'
import VueRouter from 'vue-router'
import store from '@/store'

// Vue Router 3 通过 Vue.use 注入 $route/$router，必须在创建实例前执行。
Vue.use(VueRouter)

// 懒加载：详情页体积最大，单独拆 chunk；首页/列表页保持同步导入，首屏无需等待额外请求。
// 注意：() => import(...) 返回 Promise，Vue Router 3 会自动处理异步组件。
const RequestDetailView = () => import('@/views/RequestDetailView.vue')

/**
 * 两个详情页共用的存在性守卫。
 * 为什么放在路由层而不是组件 created：组件挂载后才跳转，会先闪一下空页面；
 * 在进入前判定，地址栏直接跳到 404，体验更干净。
 */
function requireCollection(to, from, next) {
  const collection = store.getters['collections/byId'](to.params.collectionId)
  if (!collection) {
    next({ name: 'not-found', query: { from: to.fullPath, reason: 'missing-collection' } })
    return
  }
  next()
}

function requireRequest(to, from, next) {
  const collection = store.getters['collections/byId'](to.params.collectionId)
  if (!collection) {
    next({ name: 'not-found', query: { from: to.fullPath, reason: 'missing-collection' } })
    return
  }
  const request = store.getters['collections/requestById'](to.params.collectionId, to.params.requestId)
  if (!request) {
    next({ name: 'not-found', query: { from: to.fullPath, reason: 'missing-request' } })
    return
  }
  next()
}

const routes = [
  {
    path: '/',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { title: '仪表盘', icon: '◧' }
  },
  {
    path: '/collections',
    name: 'collections',
    component: () => import('@/views/CollectionsView.vue'),
    meta: { title: '集合', icon: '▤' }
  },
  {
    path: '/collections/:collectionId',
    name: 'collection-detail',
    component: () => import('@/views/CollectionDetailView.vue'),
    // beforeEnter 只对“进入该路由”生效，从集合页跳详情页时触发，组件内跳转不会重复触发。
    beforeEnter: requireCollection,
    meta: { title: '集合详情', parent: 'collections' }
  },
  {
    path: '/collections/:collectionId/requests/:requestId',
    name: 'request-detail',
    component: RequestDetailView,
    beforeEnter: requireRequest,
    // 请求详情页需要左侧集合树定位，标记 parent 供 AppShell 高亮“集合”菜单。
    meta: { title: '请求调试', parent: 'collections' }
  },
  {
    path: '/history',
    name: 'history',
    component: () => import('@/views/HistoryView.vue'),
    meta: { title: '历史', icon: '◷' }
  },
  {
    path: '/environments',
    name: 'environments',
    component: () => import('@/views/EnvironmentsView.vue'),
    meta: { title: '环境变量', icon: '⚑' }
  },
  {
    // 嵌套路由：父级只渲染设置页的页签容器，子级通过 <router-view> 渲染具体面板。
    // 子路由 path 不写前导斜杠，会拼成 /settings/general。
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
    // 访问 /settings 时重定向到默认页签；redirect 支持字符串或命名路由对象。
    redirect: { name: 'settings-general' },
    meta: { title: '设置', icon: '⚙' },
    children: [
      {
        path: 'general',
        name: 'settings-general',
        component: () => import('@/views/SettingsGeneralView.vue'),
        meta: { title: '通用设置' }
      },
      {
        path: 'data',
        name: 'settings-data',
        component: () => import('@/views/SettingsDataView.vue'),
        meta: { title: '数据管理' }
      }
    ]
  },
  {
    // 通配路由必须放在最后：Vue Router 3 按定义顺序匹配，放前面会吞掉所有地址。
    // name 用于守卫 next({ name: 'not-found' })；query.from 保留用户原本想访问的地址。
    path: '*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '页面不存在' }
  }
]

const router = new VueRouter({
  // history 模式：URL 不带 #，需要服务器回退支持；开发期由 Vite 处理。
  mode: 'history',
  routes,
  // 未匹配到路由时也走上面的 * 路由，不会渲染空白页。
  scrollBehavior() {
    // Vue Router 3 的滚动行为依赖浏览器历史；这里统一置顶，避免从长列表进详情时停留在底部。
    return { x: 0, y: 0 }
  }
})

router.beforeEach((to, from, next) => {
  // 全局前置守卫：适合做登录态、埋点、标题。这里只做标题。
  const baseTitle = 'Vue 2 API 调试台'
  document.title = to.meta && to.meta.title ? `${to.meta.title} · ${baseTitle}` : baseTitle
  next()
})

router.afterEach((to) => {
  // 全局后置守卫：导航已确认、组件开始渲染。这里同步滚动位置与一个供调试观察的属性。
  // 为什么不用 Vue Router 3 的 scrollBehavior：afterEach 能同时做非滚动的事情，
  // 且 ssr/测试环境下没有 window 时更容易兜底。
  if (typeof window !== 'undefined') {
    window.scrollTo(0, 0)
    document.documentElement.setAttribute('data-route', String(to.name || 'unknown'))
  }
})

// 路由级错误：懒加载 chunk 失败（例如发布后旧 hash 失效）时给出可读提示，而不是白屏。
router.onError((error) => {
  // 这里不引 toast，避免 router 与 UI 层循环依赖；控制台日志足够定位。
  console.error('[router] 导航失败：', error)
})

/*
 * ── 逐段导读：路由是“页面状态的骨架” ─────────────────────────
 *
 * 【1】mode: 'history' 去掉 #。
 *   需要服务器把所有未匹配路径回退到 index.html（Vite dev 已内置 history fallback）。
 *   如果直接部署到静态服务器而不配置 fallback，刷新 /collections 会 404——
 *   这不是前端 bug，是部署配置问题。hash 模式不需要服务端配合，但 URL 不好看，
 *   教学项目优先演示真实项目常见的 history 模式，并在 README 里写明部署前提。
 *
 * 【2】路由表是“文件树的路由映射”：
 *   /collections 列表；/collections/:collectionId 详情；
 *   /collections/:collectionId/requests/:requestId 请求详情（懒加载）；
 *   /history、/environments、/settings（重定向到 general）、/settings/general、/settings/data。
 *   命名路由（name）供 router.push({ name, params }) 使用；路径只是表现层。
 *
 * 【3】详情页用动态 import 懒加载，列表/设置同步加载。
 *   原因：详情页依赖 ResponsePanel/KeyValueEditor 等较重组件，首屏不需要；
 *   列表页是入口，懒加载会让首屏多一次网络往返。代码分割的粒度按“访问频率”切，
 *   不是按文件大小一刀切。
 *
 * 【4】/settings 用 redirect 到 /settings/general。
 *   用户可能手输 /settings，重定向保证有内容；同时 /settings 自身不渲染组件，
 *   避免“父路由有页面但子路由也有页面”的歧义。
 *   嵌套路由的父级使用 <router-view> 承载子页，本项目的 SettingsView 只做壳。
 *
 * 【5】通配路由 * 放在最后，且带 name: 'not-found'。
 *   Vue Router 3.6 的 '*' 匹配所有未命中路径；顺序很重要，放在前面会吞掉所有路由。
 *   404 页面读取 route.query.from 显示“你从哪里来”，但不要在守卫里把原始路径
 *   拼进 path（可能递归），用 query 更安全。
 *
 * 【6】beforeEach 做两件轻量事：设置 document.title、记录来源。
 *   真正的数据加载不放在全局守卫里：守卫没有组件实例，无法处理 loading/错误 UI；
 *   数据加载放在组件的 created/watch 更自然。
 *   守卫必须调用 next()；如果忘记，导航会一直挂起，表现为“点了没反应”。
 *
 * 【7】afterEach 滚动到顶部并写 data-route。
 *   滚动复位是 SPA 的常见缺失：从长列表进详情，浏览器会保留滚动位置，用户以为页面没变。
 *   data-route 供 CSS 做“按路由高亮/调试”，也方便自动化测试断言当前页面。
 *
 * 【8】router.onError 处理懒加载失败。
 *   发布新版本后旧 chunk 文件名变化，用户停留在旧页面点击懒加载会 404；
 *   这里只记录日志，不自动刷新（自动刷新可能丢表单）。生产项目可以提示用户“请刷新”。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. 守卫里 next(false) 后仍执行后续代码：next 不会中断函数，需要 return。
 * 2. 动态参数变化不会重建组件：详情页必须 watch('$route.params...')，见 RequestDetailView。
 * 3. redirect 写成字符串 '/settings/general' 与命名路由混用：统一用 name 更抗路径变更。
 * 4. 通配路由的 component 懒加载失败时，404 页本身也加载不出来；404 组件保持轻量/同步。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 用 vue-router@4：createRouter({ history: createWebHistory() })、router.isReady()；
 * Vue 2 用 vue-router@3：new Router({ mode: 'history' })、routes 数组。
 * 守卫 API 形状基本一致（to/from/next），但 v4 的 next 可省略、返回值式守卫是新写法；
 * 本项目按 v3 的 next 风格写，迁移时逐个改签名即可。
 */
export default router

/*

 * ── 阅读复盘：路由 ─────────────────────────────────────────
 * 路由负责“URL 到页面”的映射，以及进入页面前的守卫、离开后的
 * 滚动/标题/焦点。它是全局横切逻辑的入口。
 *
 * 【1】mode: 'history'
 * 去掉 #，URL 更干净；代价是服务器必须把所有路径回退到 index.html
 * （Vite dev 已处理，生产需配置）。hash 模式无需服务器配置，
 * 但分享链接带 #，且 SEO 不友好。
 *
 * 【2】路由表
 * / -> dashboard；/collections；/collections/:collectionId；
 * /collections/:collectionId/requests/:requestId；/history；
 * /environments；/settings（重定向到 general + 两个子路由）；
 * /404 命名路由；'*' 兜底。
 * 顺序：具体路由在前，'*' 最后；'*' 放前面会吞掉所有路由。
 *
 * 【3】懒加载
 * 除 App 外，视图都用 () => import(...)；首屏只加载当前页。
 * 代价是首次切换有短暂空白，用 loading 或骨架缓解。
 *
 * 【4】meta
 * title 用于 afterEach 写 document.title；requiresCollection/
 * requiresRequest 标记需要存在性校验的路由。meta 是路由的“注解”，
 * 不要在这里放业务数据。
 *
 * 【5】beforeEach
 * 设置标题、记录 from、对详情路由做存在性检查；不存在时
 * next({ name: 'not-found', query: { from: to.fullPath,
 * reason: 'missing-collection' } })。守卫必须保证每个分支都调用
 * next，否则导航挂起。
 *
 * 【6】beforeEnter
 * 集合详情的独享守卫，只在该路由进入时执行；比全局守卫更适合
 * “只这一页需要”的校验。它不能访问组件实例，只能读 store/路由。
 *
 * 【7】afterEach
 * 导航完成后滚动到顶部、把焦点移到主标题（可访问性）、
 * 关闭移动端菜单（本项目没有）。afterEach 不能取消导航。
 *
 * 【8】为什么用命名路由
 * push({ name: 'request-detail', params }) 比手拼字符串安全；
 * 改路径时只改路由表。query 用于可选状态（from/reason/replay）。
 *
 * 【9】常见错误：守卫里 next() 调用两次
 * 一个分支 next('/404') 后继续执行又 next()，会报
 * “next() called multiple times”。用 return next(...) 保证只走一次。
 *
 * 【10】常见错误：history 模式刷新 404
 * 生产服务器未配置 fallback；Vite preview 已处理，部署到 Nginx
 * 需要 try_files $uri /index.html。
 *
 * 【11】测试建议
 * 1）直接访问详情 URL 能渲染；
 * 2）不存在的 id 跳 404 且带 from；
 * 3）标题随路由变化；
 * 4）'*' 能兜底未知路径；
 * 5）刷新详情页不白屏。


 */

// @card VUE2-13.2 嵌套路由与子级 router-view
// Vue 2 对应写法：`children` 声明子路由，子路由的 `path` 不带前导 `/` 时相对父路径拼接。

// @card VUE2-13.4 路由懒加载与代码分割
// Vue 2 对应写法：路由组件用 `() => import('@/views/Xxx.vue')`，打包器把每个动态 import 拆成独立 chunk。

// @card VUE2-13.5 路由守卫：全局、路由独享与组件内
// Vue 2 对应写法：全局：`beforeEach`、`beforeResolve`、`afterEach`；每个导航都会经过。

// @card VUE2-13.6 meta、滚动行为与 404 兜底
// Vue 2 对应写法：`meta` 是路由记录上的自定义元信息，守卫里通过 `to.meta` 读取（标题、鉴权、面包屑）。
