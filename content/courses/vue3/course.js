/**
 * Vue 3 核心课程元数据。
 *
 * Router 与 Pinia 已拆成两个独立课程，这里只保留 Vue 3 本身。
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
    path: '../starters/vue3-starter.zip',
    dir: 'vue3',
    command: 'npm install && npm run dev',
  },
  projectStarter: {
    name: '阅读清单 · 参考版',
    path: '../starters/vue3-project-starter.zip',
    dir: 'vue3-project',
    command: 'npm install && npm run dev',
  },
  exerciseStarter: {
    name: '阅读清单 · 练习版',
    path: '../starters/vue3-project-exercises-starter.zip',
    dir: 'vue3-project-exercises',
    command: 'npm install && npm run dev',
  },
  finalProject: {
    title: '阅读清单：把 Vue 3 核心串起来',
    brief:
      '一个极简的多页面阅读记录应用。欢迎页、首页、书单、详情、统计和设置页把响应式、computed、watch、组件通信、生命周期、插槽、Vue Router 与 Pinia 串成一条真实链路。',
    requirements: [
      '一个多页面应用，不接后端，不做登录系统。',
      '欢迎页保存名字，未填写时由路由守卫重定向。',
      '书单支持搜索、状态筛选、新增、删除和切换阅读状态。',
      '详情页支持编辑书名、作者、评分和标签，并在离开时处理未保存修改。',
      '统计页从同一份 Pinia 状态计算完成率和评分分布。',
      '设置页使用嵌套路由；页面只保留可读性所需的最小样式。',
    ],
    checks: [
      '清空 localStorage 后打开 /books，会跳到欢迎页；填写名字后回到 /books。',
      '书单的搜索和筛选同步到 URL，刷新或后退后条件仍在。',
      '新增、删除、切换状态后，首页和统计页同步变化。',
      '详情页修改后直接返回会提示未保存；保存后列表同步。',
      '参考版和练习版都能独立 npm install、npm run dev、npm run build。',
      '练习版按 docs/stages.md 的 10 个阶段有明确 TODO，不直接给答案。',
    ],
    stages: [
      {
        title: '根组件与守卫',
        scenario: '打开应用，先决定谁有资格进入业务页面。',
        covers: ['setup', 'script setup', '路由守卫'],
        tasks: [
          '在 router.beforeEach 中检查读者名字。',
          '未填写时跳到 /welcome，并用 query 保存 redirect。',
          '已填写时访问欢迎页，自动回首页。',
        ],
      },
      {
        title: '书单状态',
        scenario: '书单、筛选条件和关键词共同决定页面看到的内容。',
        covers: ['ref', 'reactive', 'toRef', 'toRefs'],
        tasks: [
          '在 store 中完成筛选和统计。',
          '实现新增、更新、删除和状态切换。',
          '在详情页用 toRef 监听动态参数。',
        ],
      },
      {
        title: '派生与副作用',
        scenario: '输入关键词、切换筛选、刷新页面，结果都要保持一致。',
        covers: ['computed', 'watch', 'watchEffect'],
        tasks: [
          '用 computed 计算筛选结果和统计。',
          '用 watch 同步 URL query。',
          '用 watchEffect 更新统计页标题。',
        ],
      },
      {
        title: '生命周期与模板 ref',
        scenario: '输入框需要自动聚焦，时钟需要在离开时停止。',
        covers: ['onMounted', 'onUnmounted', '模板 ref', 'defineExpose'],
        tasks: [
          '欢迎页挂载后聚焦输入框。',
          '书单页调用子组件暴露的 focus。',
          '清理时钟和 toast 的定时器/订阅。',
        ],
      },
      {
        title: '组件契约',
        scenario: '列表只展示，父页面决定数据怎么改。',
        covers: ['props', 'emits', '具名插槽', '作用域插槽'],
        tasks: [
          '让 BookCard 只通过 props 接收数据。',
          '用 emits 把编辑、删除、切换交回父页面。',
          '补 AppPanel 和 BookCard 的插槽。',
        ],
      },
      {
        title: '表单与透传',
        scenario: '书名、作者、评分和标签共用一套输入控件。',
        covers: ['v-model', '$attrs', '组件实例 ref'],
        tasks: [
          '用 modelValue 和 update:modelValue 实现 v-model。',
          '把未声明的属性透传给 input。',
          '暴露 focus 方法给父页面。',
        ],
      },
      {
        title: '详情与离开守卫',
        scenario: '修改详情后直接返回，不能悄悄丢掉。',
        covers: ['动态路由', 'reactive', 'watch', 'onBeforeRouteLeave', '$parent'],
        tasks: [
          '按 id 找到书并填充表单。',
          '保存后清空 dirty 标记。',
          '未保存时用组件内守卫确认离开。',
        ],
      },
      {
        title: '路由进阶',
        scenario: '设置页是两个子页面，未知地址要有兜底。',
        covers: ['嵌套路由', '懒加载', 'meta', 'scrollBehavior', '404'],
        tasks: [
          '确认所有页面使用 import() 懒加载。',
          '实现 /settings 的嵌套子路由。',
          '补 meta.title、滚动行为和 404。',
        ],
      },
      {
        title: 'Pinia 插件与组合',
        scenario: '刷新后数据还在，书单知道是谁添加的。',
        covers: ['Options Store', 'Setup Store', '$patch', '$subscribe', '插件'],
        tasks: [
          '用 $patch 恢复 localStorage 状态。',
          '用 $subscribe 写回状态。',
          '让 books store 读取 session store。',
        ],
      },
      {
        title: '集成验收',
        scenario: '从欢迎页开始，把新增、筛选、详情、统计和刷新跑成一条链路。',
        covers: ['数据流', '边界状态', '构建'],
        tasks: [
          '完成全链路手工验收。',
          '检查移动端宽度和空状态。',
          '分别构建参考版与练习版。',
        ],
      },
    ],
  },
}
