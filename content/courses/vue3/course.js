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
  projectStarter: {
    name: 'Vue 3 学习工作台',
    path: '../starters/vue3-project-starter.tgz',
    dir: 'vue3-project',
    command: 'npm install && npm run dev'
  },
  exerciseStarter: {
    name: 'Vue 3 学习工作台 · 练习版',
    path: '../starters/vue3-project-exercises-starter.tgz',
    dir: 'vue3-project-exercises',
    command: 'npm install && npm run dev'
  },
  finalProject: {
    title: '学习工作台：18 个知识点的综合练习',
    brief:
      '把 18 个 Vue 3 核心知识点放进同一个可运行的单页项目：任务列表、表单、统计、主题、通知和组件插槽都能操作。源码按 src/stages/01-shell 到 08-communication 分阶段组织，先运行，再按阶段改造。',
    requirements: [
      '一个可直接运行的工作台，不接后端，不做登录。',
      '任务能新增、完成、删除、筛选，并持久化到 localStorage。',
      '至少五个子组件，覆盖 props、emits、v-model、插槽和 mitt。',
      '至少三个 composable，覆盖任务、时钟和通知。',
      '每个阶段目录有独立 README，最终在 src/app/StudyBoard.vue 拼装。',
      '用 computed、watch、watchEffect、模板 ref 和 provide/inject 串起交互。'
    ],
    checks: [
      '新增和完成任务的统计同步变化，刷新后数据仍在。',
      '任务列表至少使用一种作用域插槽，一种具名插槽。',
      '点击任务卡片的按钮，父组件收到事件，子组件不直接改任务数组。',
      '开关主题能跨层生效，搜索框能被按钮聚焦。',
      'toast 出现后自动消失，组件卸载后不再触发旧回调。'
    ],
    stages: [
      {
        title: '应用外壳与主题',
        scenario: '打开工作台，先看清页面骨架：顶部状态、任务区、右侧表单。',
        covers: ['setup', 'script setup', 'provide/inject'],
        tasks: [
          '打开 App.vue，指出哪些顶层变量直接进入了模板。',
          '把 LegacyStatus 的 Options setup 改成 script setup，保持显示一致。',
          '让 ThemeToggle 通过 inject 修改根组件提供的主题。'
        ]
      },
      {
        title: '任务状态与解构',
        scenario: '任务数据既是列表，也是筛选条件和表单草稿，先决定谁用 ref、谁用 reactive。',
        covers: ['ref', 'reactive', 'ref 与 reactive 对比', 'toRefs'],
        tasks: [
          '在 useTasks 中找出 reactive 整体和 toRefs 解构。',
          '解释为什么直接解构 reactive 后响应性会丢失。',
          '给表单增加一个 editingId 字段，用 ref 实现编辑状态。'
        ]
      },
      {
        title: '统计、筛选与副作用',
        scenario: '完成任务后，列表、完成率和页面标题都要跟着变化。',
        covers: ['computed', 'watch', 'watchEffect'],
        tasks: [
          '给任务增加「只看高优先级」筛选。',
          '把关键词搜索改成 250ms 防抖。',
          '让页面标题在完成率低于 30% 时带一个提示前缀。'
        ]
      },
      {
        title: '生命周期与清理',
        scenario: '页面上的时钟每秒走一次，通知几秒后自动消失，离开页面时都要清理。',
        covers: ['onMounted', 'onUnmounted', 'watchEffect 的清理'],
        tasks: [
          '把 useClock 改成页面不可见时暂停计时。',
          '在 StudyBoard 挂载和卸载时各打印一条日志。',
          '删掉 ToastStack 的 clearTimeout，观察后再恢复。'
        ]
      },
      {
        title: '模板引用与组件实例',
        scenario: '搜索框在页面顶部，新增任务按钮在右侧，父组件要能直接聚焦或清空子组件。',
        covers: ['模板 ref', 'defineExpose', '$refs'],
        tasks: [
          '点击「聚焦搜索」，让搜索框获得焦点。',
          '通过 composer 模板 ref 清空 TaskComposer 的表单。',
          '给 TaskComposer 增加 focusTitle，让父组件也能聚焦标题。'
        ]
      },
      {
        title: '组件契约：props 与事件',
        scenario: '任务卡只负责展示，新增表单只负责收集，所有数据修改都回到 STUDYBOARD。',
        covers: ['props', '自定义事件', '单向数据流'],
        tasks: [
          '给 TaskCard 增加 edit 事件，并在父组件里实现编辑。',
          '确认子组件没有直接修改 task.done。',
          '给 StatCard 增加 loading 状态和占位显示。'
        ]
      },
      {
        title: '复用与插槽',
        scenario: '任务面板、统计卡和提示卡的外观相似，用插槽做出差异。',
        covers: ['自定义 hooks', '默认插槽', '具名插槽', '作用域插槽'],
        tasks: [
          '把 Panel 改成可折叠面板，用 v-model 控制展开。',
          '增加 actions 具名插槽，把操作按钮交给父组件。',
          '给任务列表增加作用域插槽，让父组件决定每一行怎么渲染。'
        ]
      },
      {
        title: '跨组件通信',
        scenario: '一个新增动作要通知顶部提示，一个输入框要支持 v-model，一个主题要跨层生效。',
        covers: ['mitt', 'v-model', '$attrs', '$refs', '$parent', 'provide/inject'],
        tasks: [
          '用 mitt 增加 task-removed 通知，并在统计卡上闪一下。',
          '给 BaseInput 增加 type 和 maxlength 透传测试。',
          '把 TaskComposer 的 $parent 调用改成 emit，并说明原因。',
          '把主题从 provide/inject 改成逐层 props，比较改动量。'
        ]
      }
    ]
  }
}
