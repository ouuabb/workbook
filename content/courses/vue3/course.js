/**
 * Vue 3 核心课程元数据。
 *
 * Router 与 Pinia 已拆成两个独立课程，这里只保留 Vue 3 本身：
 * 响应式、模板、组件通信、生命周期、composables 与基础类型。
 */
export default {
  id: 'vue3',
  order: 2,
  title: 'Vue 3 核心练习册',
  shortTitle: 'Vue 3',
  subtitle: 'Composition API · 响应式 · 组件通信',
  description:
    '19 个最小知识点，从 setup、ref、reactive 到组件通信、插槽、生命周期与 composables。只练 Vue 3 核心；Router 与 Pinia 各有独立路径。',
  level: '基础到进阶',
  time: '约 9 小时',
  accent: 'blue',
  start: 'setup-basics',
  starter: {
    name: 'Vue 3 starter',
    path: '../starters/vue3-starter.tgz',
    dir: 'vue3',
    command: 'npm install && npm run dev'
  },
  finalProject: {
    title: '一页可筛选清单',
    brief:
      '用 Vue 3 核心做一个小页面：数据、筛选、组件拆分、composable 和插槽都用上。不要引入 Router 或 Pinia，这次只验证 Vue 3 本身。',
    requirements: [
      '一个列表 + 一个详情区域，不做多页路由。',
      '至少拆出三个子组件，用 props 和自定义事件通信。',
      '至少一处 computed、一处 watch 或 watchEffect、一个 composable。',
      '用插槽做一个可替换的卡片外壳。',
      '样式只要求可读；关键代码写注释。'
    ],
    checks: [
      '筛选条件变化时，列表和统计同时更新。',
      '子组件不直接修改父级数据，而是通过 emit 请求修改。',
      '把 composable 抽掉后页面仍能运行，但复用逻辑消失，能说清原因。'
    ]
  }
}
