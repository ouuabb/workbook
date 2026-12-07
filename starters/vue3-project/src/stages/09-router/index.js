/**
 * 阶段 09-router · 路由与守卫
 *
 * 【本文件在教什么】
 * 这是整个项目里唯一“配置即代码”的文件：它不渲染任何东西，只回答三个问题——
 *   1. 哪个地址对应哪个组件？（routes 表）
 *   2. 进入某个地址前后要不要拦截？（beforeEnter / beforeEach / 组件内守卫）
 *   3. 地址变了以后页面标题、滚动位置怎么处理？（afterEach / scrollBehavior）
 * 读懂它的顺序：先看“最小路由对象”，再看“一个路由对象到底在配什么”，
 * 然后看“运行时 route 对象长什么样”（页面里拿到的那份数据），最后才是守卫与滚动。
 *
 * 【本文件结构】
 *   import → 大段教学注释（最小示例 / 字段逐个解释 / route 对象 / 守卫顺序 / 常见错误）
 *   → routes 数组（8 条记录，含 1 条嵌套父路由）→ createRouter（history + scrollBehavior）
 *   → beforeEach（存在性校验）→ afterEach（标题）→ export default router
 *
 * 【在本项目的数据流】
 *   main.js: app.use(router)
 *     → 浏览器地址变化 → Vue Router 匹配 routes → 命中记录的 component 渲染到 <RouterView />
 *     → 守卫链依次执行：组件内离开守卫 → beforeEach → beforeEnter → afterEach
 *     → 页面里 useRoute() 读 params/query，useRouter() 发起 router.push
 *     → 各页面通过 name 跳转（home / collection-detail / request-detail / settings-* …），
 *       所以改 name 等于改所有跳转点；改 path 只影响直接输入地址和刷新。
 *
 * 【常见错误速查】
 *   把 route（当前地址对象）和 router（导航器）搞混；在守卫里写 this；通配路由放前面；
 *   redirect 写成字符串路径；以为同路由换参数会重建组件。详见文件内“常见错误”一节。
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
 *
 * ------------------------------------------------------------
 * 运行时 useRoute() 拿到的 route 对象长什么样
 * ------------------------------------------------------------
 *
 * 上面讲的是写出来的“路由记录”。页面里拿到的则是“当前路由对象”，由 useRoute() 返回。
 * 地址是 /collections/c-1/requests/r-2?tab=raw#headers 时，它大致长这样：
 *
 * {
 *   path: '/collections/c-1/requests/r-2',          // 不含 query 和 hash
 *   fullPath: '/collections/c-1/requests/r-2?tab=raw#headers',  // 完整地址
 *   name: 'request-detail',
 *   params: { collectionId: 'c-1', requestId: 'r-2' },
 *   query: { tab: 'raw' },
 *   hash: '#headers',
 *   meta: { title: '请求详情' },
 *   matched: [ 路由记录, 路由记录 ],                  // 从父到子匹配到的所有记录
 * }
 *
 * 几个关键事实：
 * - 这个对象是响应式的、只读的：不要写 route.params.x = ...；要变地址就用 router.push。
 * - params 里的值永远是字符串；要数字请自己 Number()。
 * - query 的值可能是 string、string[] 或 null（同名参数重复出现会变数组）。
 * - route（当前在哪）和 router（怎么去别处）是两个对象，分别由 useRoute / useRouter 得到。
 * - 组件里不要直接 import 这个文件里的 router 来读地址，用 useRoute() 才能跟着导航更新。
 * - matched 是数组，嵌套路由时能拿到父记录，常见用途是面包屑。
 * - 项目里真正用到这些字段的地方：HomeView 读 route.query.replay，CollectionDetailView 用 props
 *   接收 params（因为路由上写了 props: true），RequestDetailView 同时用 toRef 把两个 params 变成 ref。
 *
 * ------------------------------------------------------------
 * 一次导航里守卫的执行顺序
 * ------------------------------------------------------------
 *
 * 离开的组件 onBeforeRouteLeave（未保存拦截）
 *   → 全局 beforeEach（本文件最后那个“请求是否存在”的检查）
 *   → 目标路由的 beforeEnter（集合详情那条）
 *   → 组件内 onBeforeRouteUpdate（同一组件只换参数时才会触发）
 *   → 全局 beforeResolve（本项目没用）
 *   → 全局 afterEach（导航已确认，改 document.title 的地方）
 *
 * 记两句就够：离开的守卫最先跑，afterEach 最后跑；beforeEach 执行时新页面组件还没被创建，
 * 所以那里不能访问组件的 ref，只能读 to / from（两个 route 对象）和 store。
 *
 * ------------------------------------------------------------
 * 其它容易忽略的点
 * ------------------------------------------------------------
 *
 * RouterLink
 * - 渲染成 <a>，并自动加 router-link-active / router-link-exact-active 类；
 *   本项目 styles.css 用 .nav a.router-link-active 做导航高亮，所以这里不用手写 active 判断。
 * - 推荐 :to="{ name: 'history' }"：改 path 时不用改所有链接。
 *
 * 懒加载
 * - () => import(...) 返回 Promise，打包器会把该页面拆成独立 chunk，首次进入该路由才下载。
 * - 写成普通 import 也能跑，但所有页面会进主包，首屏更大。
 * - 开发时第一次点进某页，Network 面板会多一个 .js 请求，这就是懒加载在生效。
 *
 * props
 * - 除了 props: true，还能写成函数：props: (route) => ({ id: route.params.id })，
 *   用来改名、转类型，或者只挑一部分参数传给组件。
 * - 注意 props 只能拿 params，拿不到 query；需要 query 就在组件里自己 useRoute()。
 *
 * ------------------------------------------------------------
 * 常见错误
 * ------------------------------------------------------------
 *
 * 1. useRoute 和 useRouter 混用：route 是对象，router 才有 push / replace / back。
 * 2. 在 setup 之外调用 useRoute()：必须在组件 setup 期间，否则拿不到当前实例。
 * 3. 以为同一路由只换参数会重建组件：组件会被复用，要用 watch 监听参数（RequestDetailView 就这么做）。
 * 4. 以为 beforeEnter 会在参数变化时重跑：它只在“进入这条路由”时执行一次。
 * 5. 守卫里写 this：守卫是普通函数，没有组件实例；需要数据就从 store 或闭包里取。
 * 6. 通配路由放到 routes 最前面：后面的具体路由全被它吃掉；404 必须放最后。
 * 7. redirect 写成字符串 'settings-general'：会被当成路径而不是路由名，应写 { name: 'settings-general' }。
 * 8. 以为 router.push 之后 DOM 已经更新：导航是异步的，需要时 await router.push(...)。
 * 9. 不处理 push 的 rejection：重复导航到当前地址会返回一个 rejected 的 Promise。
 * 10. 在 beforeEach 里做慢请求：会拖慢每一次导航；轻量校验放守卫，重逻辑放页面。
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
  // 标题格式：'请求详情 · API 调试台'；to.meta 没有 title 时退回项目名。
  // 二选一的原因：首屏/404 也要有标题，不能出现 'undefined · API 调试台'。
  document.title = `${to.meta.title || 'API 调试台'} · API 调试台`
})

/*
 * 导出的是“路由实例”，不是当前路由对象。
 * - 其它模块 import router 主要是为了 app.use(router)（见 src/main.js）。
 * - 页面内部更推荐 useRouter() / useRoute()：它们绑定当前应用实例，测试和多应用场景下更安全。
 * 实例上常用的方法：
 *   router.push(...)     跳转并留下历史记录
 *   router.replace(...)  跳转但不留历史（筛选同步用这个）
 *   router.back()        后退
 *   router.currentRoute.value  当前路由对象（响应式）
 *   router.isReady()     等首次导航完成
 * 不执行 app.use(router)，RouterView / RouterLink / useRoute 都不会生效。
 */
export default router
