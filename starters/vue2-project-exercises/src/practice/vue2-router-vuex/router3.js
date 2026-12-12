/*
 * Vue Router 3 专项练习骨架。
 *
 * 这里不是应用入口，不会被项目自动 import。
 * 目的：把 Vue Router 3 的六件事单独拆出来，让你在一个文件里从零写，而不是只读现有 router/index.js。
 *
 * 练习方式：
 * 1. 先读对应知识卡；
 * 2. 把每个 TODO 改成真实实现；
 * 3. 自己写一个临时入口 import 这些函数做验证，或对照 src/router/index.js。
 *
 * 注意：这里故意不写核心卡标记，不参与 79 张核心卡的覆盖统计。
 */

/**
 * VUE2-11.1.1 安装 Vue Router 3 与路由表
 *
 * 目标：返回一个 VueRouter 实例。
 * 要求：
 * - Vue.use(VueRouter) 只执行一次；
 * - mode 使用 history；
 * - 传入 routes 数组；
 * - 未知地址交给最后一条 `*` 路由。
 *
 * 验收：访问 /definitely-not-found 时能命中 404 路由。
 *
 * TODO：创建并返回 router 实例。
 */
export function createRouter(routes) {
  throw new Error('TODO VUE2-11.1.1：创建 VueRouter 实例')
}

/**
 * VUE2-11.2.1 动态路由与嵌套路由
 *
 * 目标：生成至少包含以下路由的路由表：
 * - /collections
 * - /collections/:collectionId
 * - /settings 及 /settings/general、/settings/data 两个子路由
 * - 最后的 * 404
 *
 * 要求：每个路由写清 path、name、component、meta；详情页使用懒加载。
 *
 * TODO：返回路由数组。
 */
export function createRouteTable() {
  throw new Error('TODO VUE2-11.2.1：写动态路由、嵌套路由和 404')
}

/**
 * VUE2-11.3.1 编程式导航与路由传参
 *
 * 目标：从当前 route 对象里安全读取身份参数。
 * 输入：{ params, query }
 * 输出：{ collectionId, requestId }
 *
 * 要求：
 * - params 表示资源身份，query 表示筛选/分页；
 * - 缺失时返回空字符串，不要返回 undefined；
 * - 不直接拼 location.pathname。
 *
 * TODO：实现解析。
 */
export function readRouteParams(route) {
  throw new Error('TODO VUE2-11.3.1：读取 params 与 query')
}

/**
 * VUE2-11.4.1 三类守卫：路由独享守卫
 *
 * 目标：返回一个 Vue Router 3 的 guard 函数。
 * 输入：store（Vuex 实例）
 * 输出：(to, from, next) => void
 *
 * 要求：
 * - 用 store.getters['collections/byId'] 检查集合；
 * - 不存在时 next({ name: 'not-found', query: { from: to.fullPath } })；
 * - 存在时 next()；
 * - 所有分支都要终止，不能继续执行。
 *
 * TODO：返回 guard。
 */
export function requireCollection(store) {
  return function guard(_to, _from, _next) {
    throw new Error('TODO VUE2-11.4.1：实现路由独享守卫')
  }
}

/**
 * VUE2-11.4.1 请求详情守卫
 *
 * 目标：同时校验集合和请求都存在。
 * 输出：集合不存在 → 404；请求不存在 → 404；都存在 → next()。
 *
 * TODO：返回 guard。
 */
export function requireRequest(store) {
  return function guard(_to, _from, _next) {
    throw new Error('TODO VUE2-11.4.1：实现请求详情守卫')
  }
}

/**
 * VUE2-11.5.1 全局守卫、meta 与滚动
 *
 * 目标：给 router 安装：
 * - beforeEach：document.title = `${to.meta.title} · Vue 2 API 调试台`；
 * - afterEach：window.scrollTo(0, 0)，并写 document.documentElement.dataset.route；
 * - scrollBehavior：返回 { x: 0, y: 0 }。
 *
 * 要求：不要新建 Vue 实例，不要改 router 内部状态。
 *
 * TODO：安装守卫与滚动行为。
 */
export function installNavigationBehavior(router) {
  throw new Error('TODO VUE2-11.5.1：安装标题、滚动和 data-route')
}
