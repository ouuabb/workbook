/**
 * Vue Router 4 独立练习路径。
 *
 * 只练路由：怎么建表、怎么匹配、怎么跳转、怎么拦截。
 * Vue 3 本身的知识不在这里重复，示例只保留路由必需的最小页面。
 */
export default {
  id: 'vue-router',
  order: 3,
  title: 'Vue Router 练习册',
  shortTitle: 'Vue Router',
  subtitle: 'Vue Router 4 · 路由表 · 守卫',
  description:
    '8 个最小知识点：路由表、动态参数、嵌套路由、编程式导航、懒加载、全局守卫、组件内守卫、meta 与 404。每个例子都围绕同一条导航链。',
  level: 'Vue 3 之后',
  time: '约 3 小时',
  accent: 'amber',
  start: 'router-setup',
  starter: {
    name: 'Vue 3 starter',
    path: '../starters/vue3-starter.tgz',
    dir: 'vue3',
    command: 'npm install && npm run dev'
  },
  finalProject: {
    title: '一条能走通的路由链',
    brief:
      '在 starter 里做 5 个页面：首页、列表、详情、关于、404。用动态参数、嵌套布局、编程式导航、懒加载、守卫和 scrollBehavior 把它们串起来。',
    requirements: [
      '路由表至少包含一条动态路由、一条嵌套子路由、一条重定向和一个 catch-all 404。',
      '列表页用 query 保存筛选；详情页使用 props 接收参数。',
      '至少一条路由使用 () => import() 懒加载，并在构建产物中看到独立 chunk。',
      '写一个全局前置守卫和一个组件内离开守卫；守卫用返回值控制导航。',
      '给路由加 meta.title，导航后更新 document.title；列表返回时恢复滚动位置。'
    ],
    checks: [
      '直接刷新 /list/42 仍显示 42；未知路径进入 404。',
      '从详情返回列表时筛选条件保留，且浏览器返回键不会跳回已取消的路径。',
      '未登录访问受保护页会被重定向，且不会出现无限重定向。'
    ]
  }
}
