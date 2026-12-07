/**
 * Vue 3 核心课程元数据。
 *
 * Router 与 Pinia 已拆成两个独立课程，这里只保留 Vue 3 本身。
 * 综合练习把 Vue 3 核心、Vue Router、Pinia 串成一个 API 调试台。
 */
export default {
  id: 'vue3',
  order: 2,
  title: 'Vue 3 核心练习册',
  shortTitle: 'Vue 3',
  subtitle: 'Composition API · 响应式 · 组件通信',
  description:
    '19 个最小知识点，从 setup、ref、reactive 到组件通信、插槽、生命周期与 composables。只练 Vue 3 核心；Router 与 Pinia 各有独立路径，最后用一个 API 调试台综合起来。',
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
    name: 'API 调试台 · 参考版',
    path: '../starters/vue3-project-starter.zip',
    dir: 'vue3-project',
    command: 'npm install && npm run dev',
  },
  exerciseStarter: {
    name: 'API 调试台 · 练习版',
    path: '../starters/vue3-project-exercises-starter.zip',
    dir: 'vue3-project-exercises',
    command: 'npm install && npm run dev',
  },
  finalProject: {
    title: 'API 调试台：把 Vue 3 核心串起来',
    brief:
      '一个极简的多页面 API 调试台。请求台、集合、历史、环境和设置页把响应式、computed、watch、组件通信、生命周期、插槽、Vue Router 与 Pinia 串成一条真实链路。不接后端，不做登录。',
    requirements: [
      '一个多页面应用，请求直接发往公开 API，数据只存在 localStorage。',
      '工作台支持方法、URL、params、headers、body、发送、取消、耗时和响应。',
      '集合支持新增、删除、保存请求；请求详情支持编辑、删除和未保存离开确认。',
      '历史支持记录、方法筛选、重放；环境支持切换和 {{baseUrl}} 替换。',
      '设置页使用嵌套路由；提供 Options API 的 $refs / $parent 只读对照。',
      '页面和样式保持极简，不堆叠业务卡片；每个页面只承担一个主要任务。',
    ],
    checks: [
      '工作台能发出 GET /posts/1，并看到状态码、耗时和 JSON。',
      '保存请求到集合，刷新后集合和请求还在；删除集合时历史同步清理。',
      '详情页修改后直接返回会提示未保存；保存后列表同步。',
      '历史筛选写入 query，刷新后保留；点重放后首页载入该请求。',
      '环境切换后实际 URL 变化；设置页刷新后超时时间保留。',
      '练习版按 docs/stages.md 的 10 个阶段有明确 TODO，不直接给答案。',
      '参考版和练习版都能独立 npm install、npm run dev、npm run build。',
    ],
    stages: [
      {
        title: '应用骨架与守卫',
        scenario: '先让应用能导航，再处理不存在的集合和请求。',
        covers: ['setup', 'script setup', 'Router 全局守卫', '404'],
        tasks: [
          '读 App.vue、main.js，确认 pinia 先于 router 安装。',
          '补 router.beforeEach，请求不存在时回集合详情。',
          '补 router.afterEach，用 meta.title 设置页面标题。',
        ],
      },
      {
        title: '请求工作台',
        scenario: '从编辑一条请求，到拿到响应。',
        covers: ['ref', 'reactive', 'toRefs', 'computed', 'watch', 'watchEffect', '生命周期'],
        tasks: [
          '用 reactive 建请求草稿，用 toRefs 拆字段给模板。',
          '用 computed 替换环境变量并拼接 query。',
          '用 useRequestRunner 发送、取消、显示耗时。',
          '用 watchEffect 更新标题，用 onMounted 聚焦 URL。',
        ],
      },
      {
        title: '集合与请求',
        scenario: '把请求存下来，再找回来。',
        covers: ['Pinia Setup Store', 'storeToRefs', 'getters', 'actions', '动态路由'],
        tasks: [
          '用 storeToRefs 取集合和统计。',
          '实现集合的新增、删除和请求列表。',
          '用 toRef 接收动态路由参数，跳到请求详情。',
        ],
      },
      {
        title: '详情编辑与组件内守卫',
        scenario: '编辑请求时离开页面，不能悄悄丢掉修改。',
        covers: ['props', 'emits', 'v-model', 'reactive', 'watch', 'onBeforeRouteLeave'],
        tasks: [
          '创建可编辑的 reactive 草稿，并标记 dirty。',
          '让 KeyValueEditor 通过 props / emits 更新参数行。',
          '用 AppInput 的 v-model 和 $attrs 接输入。',
          '用组件内守卫拦截未保存离开。',
        ],
      },
      {
        title: '历史与环境',
        scenario: '重放缓存的请求，并切换不同环境。',
        covers: ['query', 'watch', 'storeToRefs', '可写 computed'],
        tasks: [
          '把方法筛选写进 query，并和本地状态同步。',
          '重放请求时带上 ?replay=id。',
          '用可写 computed 把环境 baseUrl 输入接到 setVariable。',
        ],
      },
      {
        title: '组件契约',
        scenario: '把输入、面板、列表拆成可复用组件。',
        covers: ['props', 'emits', 'v-model', '$attrs', '具名插槽', '作用域插槽'],
        tasks: [
          '让 AppInput 通过 $attrs 透传属性并暴露 focus。',
          '用 AppPanel 的 header/actions/footer 插槽组织响应面板。',
          '用 RequestList 的作用域插槽把 request 交给父级。',
        ],
      },
      {
        title: '通知与跨组件通信',
        scenario: '发送、保存、删除后，在右下角给出统一反馈。',
        covers: ['mitt', 'composable', 'onUnmounted', '定时器清理'],
        tasks: [
          '用 mitt 建立事件总线。',
          '在 ToastHost 订阅 toast，并清理监听和定时器。',
          '封装 useToast，在页面里统一发通知。',
        ],
      },
      {
        title: 'Pinia 持久化',
        scenario: '刷新页面后，集合、历史和设置仍然存在。',
        covers: ['Options Store', 'Setup Store', '$patch', '$subscribe', 'Pinia 插件'],
        tasks: [
          '按 store.$id 从 localStorage 恢复快照。',
          '用 $subscribe 写回，并设置 detached: true。',
          '在设置页用 $patch 恢复默认值。',
        ],
      },
      {
        title: '路由进阶',
        scenario: '设置页有两个子页，未知地址有兜底。',
        covers: ['嵌套路由', '懒加载', 'meta', 'scrollBehavior', '路由独享守卫'],
        tasks: [
          '确认所有页面用 import() 懒加载。',
          '给集合详情加 beforeEnter。',
          '补 scrollBehavior 和 404。',
        ],
      },
      {
        title: '集成验收',
        scenario: '从请求台到集合、详情、历史、环境、设置跑完整链路。',
        covers: ['数据流', '边界状态', '构建'],
        tasks: [
          '完成发送、保存、编辑、删除、重放的全链路。',
          '检查空集合、无历史、无环境等边界状态。',
          '分别构建参考版和练习版。',
        ],
      },
    ],
  },
}
