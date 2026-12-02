/**
 * Vue 2 课程元数据。
 *
 * 新增课程时，复制这个目录结构，补一份 course.js 和 lessons.js，
 * 构建脚本会自动发现它，并生成课程首页、详情页和总索引卡片。
 */
export default {
  id: 'vue2',
  order: 1,
  title: 'Vue 2 单点练习册',
  shortTitle: 'Vue 2',
  subtitle: 'Options API · Vuex 3 · Vue Router 3',
  description:
    '17 个最小知识点，从模板、指令、响应式到组件、Vuex 和 Router。每节只解决一个问题，代码完整、注释到位，最后用一个三页练习收口。',
  level: '基础到进阶',
  time: '约 9 小时',
  accent: 'green',
  start: 'template',
  starter: {
    name: 'Vue 2 starter',
    path: '../starters/vue2-starter.tgz',
    command: 'npm install && npm run dev'
  },
  finalProject: {
    title: '三页学习清单',
    brief:
      '用 Vue 2 + Vuex 3 + Router 3 做一个能运行的小练习，把 17 个单点串起来。不要做后台，不要登录，只做三页。',
    requirements: [
      '三个路由：清单页、详情页、关于页；详情页使用动态参数，清单页用 query 保存筛选。',
      '组件拆分：列表、卡片、状态按钮各自独立，通过 props 和自定义事件通信。',
      'Vuex 管理清单数据和筛选状态；至少一个 getter、一个异步 action、一个模块。',
      '至少一处 computed、一处 watch、一处插槽、一个自定义指令。',
      '样式只要求可读；把关键代码注释写清楚。'
    ],
    checks: [
      '刷新详情页仍是同一条数据，刷新清单页筛选条件仍保留。',
      '能从清单进入详情再返回，不丢数据、不重复请求。',
      '抽掉任意一个知识点（props、Vuex、Router）项目会明显缺一块，能说清原因。'
    ]
  }
}
