/**
 * Vue 2 课程元数据。
 *
 * 新增课程时，复制这个目录结构，补一份 course.js 和 lessons.js，
 * 构建脚本会自动发现它，并生成课程首页、详情页和总索引卡片。
 */
export default {
  id: 'vue2',
  order: 1,
  title: 'Vue 2：Options API 与 Vuex/Router 3',
  shortTitle: 'Vue 2',
  subtitle: 'Options API · Vuex 3 · Vue Router 3',
  description:
    '17 个知识讲解，从模板、响应式到组件、Vuex 和 Router；最后用一套参考项目和一套练习项目，把知识放进完整的 API 调试台。',
  level: '基础到进阶',
  time: '约 9 小时',
  accent: 'green',
  start: 'template',
  projectStarter: {
    name: 'Vue 2 API 调试台 · 参考项目',
    path: '../starters/vue2-project-starter.zip',
    dir: 'vue2-project',
    command: 'npm install && npm run dev',
  },
  exerciseStarter: {
    name: 'Vue 2 API 调试台 · 练习项目',
    path: '../starters/vue2-project-exercises-starter.zip',
    dir: 'vue2-project-exercises',
    command: 'npm install && npm run dev',
  },
  finalProject: {
    title: 'API 调试台：把 Vue 2 串起来',
    brief:
      '一个极简的多页面 API 调试台。用 Vue 2、Vuex 3 和 Router 3 把请求、集合、历史、环境和设置串起来；不接后端，不做登录。',
    requirements: [
      '工作台支持方法、URL、params、headers、body、发送、取消、耗时和响应。',
      '集合支持新增、删除、保存请求；请求详情支持编辑、删除和未保存离开确认。',
      '历史支持记录、方法筛选、重放；环境支持切换和 {{baseUrl}} 替换。',
      'Vuex 管理集合、历史、环境和设置；至少一个 getter、一个异步 action、一个模块。',
      '设置页使用嵌套路由；页面和样式保持极简，不堆叠业务卡片。',
    ],
    checks: [
      '工作台能发出 GET /posts/1，并看到状态码、耗时和 JSON。',
      '保存请求到集合，刷新后集合和请求还在；删除集合时历史同步清理。',
      '详情页修改后直接返回会提示未保存；保存后列表同步。',
      '历史筛选写入 query，刷新后保留；点重放后首页载入该请求。',
      '参考项目和练习项目都能独立 npm install、npm run dev、npm run build。',
    ]
  }
}
