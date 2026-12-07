/**
 * Pinia 独立练习路径。
 *
 * 只练状态管理：安装、state、getter、action、解构、setup store、插件与组合。
 * 页面示例围绕计数器和购物车，不包含 Vue 3 语法教学。
 */
export default {
  id: 'pinia',
  order: 4,
  title: 'Pinia 练习册',
  shortTitle: 'Pinia',
  subtitle: 'Pinia 4 · 状态 · 插件 · 组合',
  description:
    '基于 Pinia 4.1 的 8 个最小知识点：安装、state、getters、actions、storeToRefs、Setup Store、持久化插件、跨 store 组合。每个例子都从官方文档的推荐写法出发。',
  level: 'Vue 3 之后',
  time: '约 3 小时',
  accent: 'violet',
  start: 'pinia-setup',
  starter: {
    name: 'Vue 3 starter',
    path: '../starters/vue3-starter.zip',
    dir: 'vue3',
    command: 'npm install && npm run dev'
  },
  finalProject: {
    title: '一个能持久化的购物车',
    brief:
      '在 starter 里做用户、购物车、结算三个 store：用户提供登录状态，购物车算总价，结算组合两者；再用插件持久化购物车。',
    requirements: [
      '至少一个 Options Store 和一个 Setup Store。',
      'state 只保存原始数据，总价、数量等由 getter 派生。',
      '所有写操作放进 action；异步 action 有 loading 和错误状态。',
      '用 storeToRefs 在组件里解构 state/getter，action 仍从 store 调用。',
      '写一个只持久化购物车的插件，并说明为什么 loading 不写入 localStorage。'
    ],
    checks: [
      '刷新页面后购物车数量和商品仍在。',
      '组件不直接修改另一个 store 的内部数据，而是调用 action。',
      '在 Vue Devtools 的 Pinia 面板能看到三个 store 及各自状态。'
    ]
  }
}
