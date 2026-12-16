/**
 * src/router/index.js —— 路由表与全局守卫
 *
 * 1. 本文件教什么
 *    Vue Router 4 的基本三件事：用 createRouter + createWebHistory 建路由器、
 *    用「静态路径 / 动态参数 / 嵌套 children / catch-all」四种写法描述页面关系、
 *    用 beforeEach 做「进入页面前的最后一次检查」。
 * 2. 这些 API 的最小用法
 *    const router = createRouter({ history: createWebHistory(), routes: [...] })
 *    router.beforeEach((to) => { if (条件不满足) return { name: '目标路由' } })
 * 3. 本文件在数据流里起什么作用
 *    路由是页面层的入口：URL → 组件，组件再从 store 里取自己关心的部分。
 *    守卫里会读 collections store，用来识别「数据库里已经不存在的集合 id」。
 * 4. 常见错误
 *    - 404 写成 path: '*'：路由匹配会报错，Vue Router 4 要求 :pathMatch(.*)*。
 *    - 在模块顶层调用 useCollectionsStore()：此时 pinia 还没 install，会直接抛错。
 *      （本文件只在守卫的「导航时」回调里调用，所以是安全的。）
 *    - 忘记 scrollBehavior，切换页面后滚动位置会停留在上一页的位置。
 * 5. 相关文件
 *    ../main.js（app.use(router) 的时机）、../App.vue（RouterView）、../stores/index.js（pinia 实例）
 * 6. 阅读顺序
 *    先看 routes 数组的分层，再看守卫末尾的返回结构。
 */
// ────────────────────────────────────────────────────────────
// 路由表的设计说明
// ────────────────────────────────────────────────────────────
//
// 【一、为什么路由集中在 index.js】
// 1. 一个地方能看全应用的页面结构。
// 2. 组件里只写「去哪里」，不关心路径长什么样。
// 3. 改路径只改一处，导航链接与页面实现都不用动。
//
// 【二、路由表的组织】
// 1. 工作台放在 /，作为首页。
// 2. 集合列表 /collections，集合详情带参数 :collectionId。
// 3. 请求详情是详情页的下一层，两个参数都要。
// 4. 历史、环境各占一条。
// 5. 设置用嵌套路由，父路由只负责导航与出口。
// 6. 最后一条是 catch-all 404，必须放在数组末尾。
//
// 【三、参数与 props】
// 1. 本项目页面里用 useRoute() 取参数，没有开 props: true。
// 2. 为什么？参数要在 computed 里组合使用，props 反而多一层。
// 3. 如果页面想做成纯组件，再用 props: true 把参数注入。
//
// 【四、懒加载】
// 1. () => import(...) 让每个页面单独打包。
// 2. 首屏只加载首页，切页时再下载对应 chunk。
// 3. 懒加载路径写了 ./views/...，构建时会被解析成 chunk。
//
// 【五、导航守卫】
// 1. beforeEach 里主要处理「记录来源标题」这类全局逻辑。
// 2. 守卫必须调用 next() 或返回 true/false，否则导航卡住。
// 3. 用户在守卫里跳转要小心环路，目标不能是当前路由。
// 4. 404 由路由表兜底，不用在守卫里手写判断。
//
// 【六、滚动行为】
// 1. 切路由后回到页面顶部是默认体验。
// 2. scrollBehavior 返回 { top: 0 } 即可。
// 3. 浏览器前进后退时保留位置，交给浏览器原生行为。
//
// 【七、常见错误】
// 1. catch-all 写在数组中间，后面的路由永远匹配不到。
// 2. 路径拼写大小写不一致，Windows 上没问题、部署后 404。
// 3. 嵌套路由的父组件忘记写 <RouterView>，子页不渲染。
// 4. 在守卫里做异步请求却不 await，导航提前放行。
// 5. 用字符串拼路由，参数含斜杠时出错；用命名路由更稳。
//
// 【八、练习】
// 1. 给 404 页加上「返回上一页」。
// 2. 增加 /collections/:id/edit 的子路由。
// 3. 用 meta.title 统一维护页面标题。
//
// ────────────────────────────────────────────────────────────

import { createRouter, createWebHistory } from 'vue-router'
import { useCollectionsStore } from '@/stores/collections'

const routes = [
  {
    path: '/',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { title: '工作台' },
  },
  {
    path: '/collections',
    name: 'collections',
    component: () => import('@/views/CollectionsView.vue'),
    meta: { title: '集合' },
  },
  {
    path: '/collections/:collectionId',
    name: 'collection-detail',
    component: () => import('@/views/CollectionDetailView.vue'),
    meta: { title: '集合详情' },
  },
  {
    path: '/collections/:collectionId/requests/:requestId',
    name: 'request-detail',
    component: () => import('@/views/RequestDetailView.vue'),
    meta: { title: '请求调试' },
  },
  {
    path: '/history',
    name: 'history',
    component: () => import('@/views/HistoryView.vue'),
    meta: { title: '历史' },
  },
  {
    path: '/environments',
    name: 'environments',
    component: () => import('@/views/EnvironmentsView.vue'),
    meta: { title: '环境' },
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { title: '设置' },
    // 直接访问 /settings 时落到通用设置，避免出现「空父页面」。
    redirect: { name: 'settings-general' },
    children: [
      {
        path: 'general',
        name: 'settings-general',
        component: () => import('@/views/SettingsGeneralView.vue'),
        meta: { title: '设置 · 通用' },
      },
      {
        path: 'data',
        name: 'settings-data',
        component: () => import('@/views/SettingsDataView.vue'),
        meta: { title: '设置 · 数据' },
      },
    ],
  },
  {
    // 必须放在最后：:pathMatch(.*)* 会吃掉前面所有规则都没匹配上的路径。
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '页面不存在' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  /**
   * 切页面后回到顶部；带 hash 的站内锚点（例如 /history#top）交给浏览器滚动；本项目用 Web History，`#` 是页内锚点而非路由前缀。
   * savedPosition 在浏览器前进/后退时不为 null，这时应该恢复历史位置而不是置顶。
   */
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
})

// [Router 专项] 先读专项卡 VUE3-11.1.1、VUE3-11.1.2、VUE3-11.2.1、VUE3-11.2.2、VUE3-11.4.1、VUE3-11.4.2、VUE3-11.4.3、VUE3-11.5.1。
// 本路由表已经给出静态、动态、嵌套、404；你要补的是：
// 1. 集合详情、请求详情的 beforeEnter；
// 2. router.afterEach 写 data-route；
// 3. RequestDetailView 的 onBeforeRouteLeave。
// 具体边界和验收见 docs/router-pinia-stages.md。
//
// TODO [阶段 1 · 骨架与路由] @todo VUE3-10.2.3
// 目标：装配单页应用的入口链路——懒加载路由表、全局守卫改标题、404 兜底都能工作
// 输入：to（目标路由位置）、to.meta.title、store 里的集合与请求
// 输出：每次导航把 document.title 改成「<页面标题> · Vue 3 API 调试台」；访问不存在的集合/请求时跳回列表并带 missing 参数
// 验收：点导航标题跟着变；访问 /collections/nope 自动跳回 /collections?missing=nope；访问 /definitely-not-found 显示 404 页
// 提示：守卫内部才安全 useCollectionsStore()（此时 pinia 已安装）；返回值的语义是「不返回=放行 / 返回位置对象=改道 / 返回 false=中断」
//
// 占位实现：只放行，不设标题、也不校验 id（页面仍可打开）。
router.beforeEach(() => true)
export default router
