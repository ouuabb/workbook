/**
 * Vue 3 课程元数据。
 *
 * 与 Vue 2 课程保持同样的内容接口；构建器只认接口，不认具体框架，
 * 因此未来增加 React、TS 等课程时，不需要修改页面模板。
 */
export default {
  id: 'vue3',
  order: 2,
  title: 'Vue 3 单点练习册',
  shortTitle: 'Vue 3',
  subtitle: 'Composition API · Pinia · Vue Router 4',
  description:
    '21 个最小知识点，从 setup、ref、reactive 到组件通信、composables、Pinia 与 Router。每节只练一个点，最后用一个三页练习把知识接起来。',
  level: '基础到进阶',
  time: '约 11 小时',
  accent: 'blue',
  start: 'setup-basics',
  starter: {
    name: 'Vue 3 starter',
    path: '../starters/vue3-starter.tgz',
    command: 'npm install && npm run dev'
  },
  finalProject: {
    title: '三页学习清单',
    brief:
      '用 Vue 3 + Pinia + Router 4 做一个能运行的小练习，把 21 个单点串起来。不要做后台，不要登录，只做三页。',
    requirements: [
      '三个路由：清单页、详情页、关于页；详情页使用动态参数，清单页用 query 保存筛选。',
      '至少拆出三个子组件，用 defineProps / defineEmits 或 defineModel 通信。',
      '用 Pinia 管理清单和筛选状态；至少一个 getter、一个异步 action、一个独立 store 文件。',
      '至少一处 computed、一处 watch 或 watchEffect、一个插槽、一个 composable。',
      '样式只要求可读；把关键代码注释写清楚。'
    ],
    checks: [
      '刷新详情页仍是同一条数据，刷新清单页筛选条件仍保留。',
      '能从清单进入详情再返回，不丢数据、不重复请求。',
      '抽掉任意一个知识点（props、Pinia、Router）项目会明显缺一块，能说清原因。'
    ]
  }
}
