/**
 * Vue Router 4 单点课程。
 *
 * 顺序按“先能跳，再会匹配，再会拦”组织。
 * 每节只解释一个路由概念，代码直接对应官方文档的推荐写法。
 */
export const lessons = [
  {
    slug: 'router-setup',
    chapter: '01',
    phase: '基础',
    day: 1,
    title: '创建路由器与两个出口',
    point: 'RouterView 是页面出口，RouterLink 是站内导航；createRouter 把路径映射到组件。',
    subtitle: 'createRouter、history、app.use',
    duration: 25,
    level: '基础',
    summary: '先让两个页面切换起来。路由表负责匹配，RouterView 负责渲染，RouterLink 负责不刷新页面地跳转。',
    tags: ['createRouter', 'RouterView', 'RouterLink'],
    concepts: [
      {
        title: '路由是 URL 和组件的对照表',
        body: '每条路由至少有 path 和 component。路由器根据当前 URL 找到组件，再放进最近的 RouterView。history 决定地址栏长什么样：createWebHistory 是普通路径，createWebHashHistory 带 #。'
      }
    ],
    reference: {
      label: 'Vue Router：Getting Started',
      url: 'https://router.vuejs.org/guide/'
    },
    code: {
      label: 'src/router/index.js · 最小路由表',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import AboutView from '../views/AboutView.vue'

// 路由表：一条 path 对应一个组件
const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/about', name: 'about', component: AboutView }
]

const router = createRouter({
  // 普通 URL：/about。部署到静态服务器时，要回退到 index.html
  history: createWebHistory(),
  routes
})

export default router`
    },
    practice: { title: '补一条 /about 路由' },
    pitfalls: [
      '只用普通 <a> 标签。整页会刷新，单页应用的状态会丢失。',
      '忘记 app.use(router)。RouterView 和 RouterLink 不会工作。'
    ]
  },
  {
    slug: 'dynamic-routes',
    chapter: '02',
    phase: '基础',
    day: 1,
    title: '动态参数与 props',
    point: '路径里的 :id 是占位符；props: true 把参数变成组件的普通 prop，组件不必依赖 $route。',
    subtitle: 'params、props: true、参数类型',
    duration: 30,
    level: '基础',
    summary: '同一个详情组件要服务很多条数据。让 URL 带 id，组件只接收 id，数据由组件自己查。',
    tags: ['params', 'props', '动态路由'],
    concepts: [
      {
        title: '一个组件，多个 URL',
        body: '动态段用冒号声明，例如 /users/:id。匹配后参数放在 route.params 里，值永远是字符串。props: true 可以把参数直接映射成组件 props，组件更容易测试。'
      }
    ],
    reference: {
      label: 'Vue Router：Dynamic Route Matching',
      url: 'https://router.vuejs.org/guide/essentials/dynamic-matching.html'
    },
    code: {
      label: 'src/router/index.js · 动态路由',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import UserView from '../views/UserView.vue'

const routes = [
  {
    path: '/users/:id',
    name: 'user',
    component: UserView,
    // 把 params.id 直接作为 id prop 传给 UserView
    props: true
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router`
    },
    practice: { title: '把用户参数变成 prop' },
    pitfalls: [
      '在模板里重复取 route.params.id，组件和路由耦合太紧。',
      '把参数当数字做加减。params 的值永远是字符串，需要 Number()。'
    ]
  },
  {
    slug: 'nested-routes',
    chapter: '03',
    phase: '基础',
    day: 1,
    title: '嵌套路由与共享布局',
    point: '父路由的组件里再放一个 RouterView，子路由就渲染在这个出口；父路径不会重复写。',
    subtitle: 'children、嵌套 RouterView、重定向',
    duration: 30,
    level: '基础',
    summary: '设置页有共同侧栏，但右侧内容会换。把侧栏放在父组件，把子页面放进父组件的 RouterView。',
    tags: ['children', '嵌套路由', 'redirect'],
    concepts: [
      {
        title: '父组件提供外壳，子路由提供内容',
        body: '父路由的 component 只负责布局和子级导航，必须包含自己的 RouterView。children 里的 path 是相对路径，不能以 / 开头；空子路径可以配合 redirect 设置默认页。'
      }
    ],
    reference: {
      label: 'Vue Router：Nested Routes',
      url: 'https://router.vuejs.org/guide/essentials/nested-routes.html'
    },
    code: {
      label: 'src/router/index.js · 嵌套设置页',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import SettingsView from '../views/SettingsView.vue'
import ProfileView from '../views/ProfileView.vue'
import SecurityView from '../views/SecurityView.vue'

const routes = [
  {
    path: '/settings',
    component: SettingsView,
    children: [
      // 访问 /settings 时默认进入个人资料
      { path: '', redirect: { name: 'settings-profile' } },
      { path: 'profile', name: 'settings-profile', component: ProfileView },
      { path: 'security', name: 'settings-security', component: SecurityView }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router`
    },
    practice: { title: '给设置页加一个账单子页' },
    pitfalls: [
      '子路由 path 写成 /profile。它会被当成根路径，而不是父级子路径。',
      '父组件忘记写 RouterView。子路由匹配成功，但页面没有出口。'
    ]
  },
  {
    slug: 'programmatic-navigation',
    chapter: '04',
    phase: '基础',
    day: 1,
    title: '编程式导航与 query',
    point: 'useRouter 负责跳转，useRoute 负责读当前地址；push 会留历史，replace 不会。',
    subtitle: 'useRouter、useRoute、query、命名路由',
    duration: 30,
    level: '基础',
    summary: '搜索框不应该拼字符串跳转。用命名路由和 query 对象，参数会被正确编码，刷新也能恢复。',
    tags: ['useRouter', 'useRoute', 'query', 'replace'],
    concepts: [
      {
        title: '导航是动作，路由是快照',
        body: 'router 是导航器，提供 push、replace、back。route 是当前地址的只读快照，包含 params、query、hash 和 fullPath。query 适合可分享的筛选条件，params 适合资源 id。'
      }
    ],
    reference: {
      label: 'Vue Router：Programmatic Navigation',
      url: 'https://router.vuejs.org/guide/essentials/navigation.html'
    },
    code: {
      label: 'src/views/SearchView.vue · 用 query 保存关键词',
      lang: 'vue',
      source: `<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

// 第一次进入时，从 URL 恢复关键词
const keyword = ref(String(route.query.q || ''))

// 浏览器前进/后退时，输入框也要跟着变
watch(
  () => route.query.q,
  (value) => {
    keyword.value = String(value || '')
  }
)

function submit() {
  // 命名路由 + query：刷新、分享、返回都能恢复条件
  router.push({
    name: 'search',
    query: keyword.value ? { q: keyword.value } : {}
  })
}
</script>

<template>
  <form class="search" @submit.prevent="submit">
    <label>
      搜索关键词
      <input v-model.trim="keyword" placeholder="例如：路由" />
    </label>
    <button type="submit">搜索</button>
    <p>当前地址：{{ route.fullPath }}</p>
  </form>
</template>`
    },
    practice: { title: '把搜索提交改成 replace' },
    pitfalls: [
      '用字符串拼接 /search?q= 关键词。空格、&、中文都可能把地址拼坏。',
      '把 route 当 router 用。route 没有 push 方法。'
    ]
  },
  {
    slug: 'lazy-loading',
    chapter: '05',
    phase: '进阶',
    day: 1,
    title: '路由懒加载与代码分割',
    point: '把组件写成 () => import()，路由首次进入时才下载对应 chunk。',
    subtitle: '动态 import、chunk、首屏体积',
    duration: 25,
    level: '进阶',
    summary: '首页不需要立刻加载“关于”页。把非首屏路由改成动态 import，构建时会拆成独立文件。',
    tags: ['懒加载', 'import()', 'chunk'],
    concepts: [
      {
        title: '按路由拆包',
        body: '静态 import 会把组件打进入口包。路由的 component 接收一个返回 Promise 的函数，Vue Router 会在导航时等待它加载完成。Vite 会自动为动态 import 生成独立 chunk。'
      }
    ],
    reference: {
      label: 'Vue Router：Lazy Loading Routes',
      url: 'https://router.vuejs.org/guide/advanced/lazy-loading.html'
    },
    code: {
      label: 'src/router/index.js · 懒加载 About',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView
  },
  {
    path: '/about',
    name: 'about',
    // 访问 /about 时才下载 AboutView 的 chunk
    component: () => import('../views/AboutView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router`
    },
    practice: { title: '把 About 页改成懒加载' },
    pitfalls: [
      '写成 component: import(...)。这里需要函数，不是 Promise。',
      '把所有组件都改成懒加载。首屏组件仍应静态导入，否则多一次网络往返。'
    ]
  },
  {
    slug: 'global-guards',
    chapter: '06',
    phase: '守卫',
    day: 1,
    title: '全局前置守卫与重定向',
    point: 'beforeEach 在每次导航前执行；返回 false 取消，返回路由地址则重定向。',
    subtitle: 'beforeEach、meta、afterEach',
    duration: 35,
    level: '进阶',
    summary: '受保护页面不能只靠隐藏链接。导航前检查登录状态，未登录就带着 redirect 参数去登录页。',
    tags: ['beforeEach', 'meta', 'redirect'],
    concepts: [
      {
        title: '在导航发生前做决定',
        body: 'beforeEach 接收 to 和 from。返回 true 或什么都不返回表示放行；返回 false 表示取消；返回 { name: "login" } 表示改道。重定向目标要判断是否已经是登录页，避免无限循环。'
      }
    ],
    reference: {
      label: 'Vue Router：Navigation Guards',
      url: 'https://router.vuejs.org/guide/advanced/navigation-guards.html'
    },
    code: {
      label: 'src/router/index.js · 登录守卫',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import { isLoggedIn } from '../auth'
import HomeView from '../views/HomeView.vue'
import DashboardView from '../views/DashboardView.vue'
import LoginView from '../views/LoginView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardView,
    meta: { requiresAuth: true, title: '控制台' }
  },
  { path: '/login', name: 'login', component: LoginView }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  // 只拦需要登录的页面；登录页本身必须放行
  if (to.meta.requiresAuth && !isLoggedIn.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
})

router.afterEach((to) => {
  document.title = to.meta.title || '路由练习'
})

export default router`
    },
    practice: { title: '给 /admin 加登录检查' },
    pitfalls: [
      '返回 { name: "login" } 却不判断 to.name，登录页也会被拦，形成死循环。',
      '在守卫里直接改 isLoggedIn，而不是在登录动作里改。守卫只负责判断。'
    ]
  },
  {
    slug: 'route-guards',
    chapter: '07',
    phase: '守卫',
    day: 1,
    title: '路由独享守卫与组件内守卫',
    point: 'beforeEnter 只在进入该路由时执行；onBeforeRouteLeave 在离开组件前执行，适合拦截未保存修改。',
    subtitle: 'beforeEnter、onBeforeRouteLeave、beforeRouteUpdate',
    duration: 35,
    level: '进阶',
    summary: '有些规则只属于一个页面。把进入检查写在路由上，把离开确认写在组件里，不要把所有逻辑都塞进全局守卫。',
    tags: ['beforeEnter', 'onBeforeRouteLeave', '未保存'],
    concepts: [
      {
        title: '守卫放在最靠近规则的地方',
        body: 'beforeEnter 写在路由记录上，只在进入时触发，params 或 query 变化不会触发。组件内守卫能拿到组件实例和状态；onBeforeRouteLeave 返回 false 会取消离开。'
      }
    ],
    reference: {
      label: 'Vue Router：In-Component Guards',
      url: 'https://router.vuejs.org/guide/advanced/navigation-guards.html#in-component-guards'
    },
    code: {
      label: 'src/router/index.js · 编辑页入口守卫',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import EditView from '../views/EditView.vue'
import HomeView from '../views/HomeView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/edit',
    name: 'edit',
    component: EditView,
    beforeEnter: (to) => {
      // 从当前导航目标读取 query，不直接读 window.location
      const allowed = to.query.allow === '1'
      return allowed ? true : { name: 'home' }
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router`
    },
    practice: { title: '离开编辑页前做一次确认' },
    pitfalls: [
      '以为 beforeEnter 会在 /edit/1 到 /edit/2 时触发。只有进入该路由才触发。',
      '在组件内守卫里直接修改路由。应返回 false 或目标地址，让路由器处理导航。'
    ]
  },
  {
    slug: 'meta-scroll-404',
    chapter: '08',
    phase: '收口',
    day: 1,
    title: 'meta、滚动行为与 404',
    point: 'meta 放路由级信息，scrollBehavior 管滚动位置，catch-all 路由接住所有未知地址。',
    subtitle: 'meta.title、scrollBehavior、/:pathMatch(.*)*',
    duration: 30,
    level: '进阶',
    summary: '路由不仅是页面映射，还承载标题、权限标记和回退行为。最后把这些收口成一条完整导航链。',
    tags: ['meta', 'scrollBehavior', '404'],
    concepts: [
      {
        title: '未知地址也要有归宿',
        body: '最后一条路由用 /:pathMatch(.*)* 捕获所有未匹配路径，通常指向 404 页面。scrollBehavior 在导航后返回滚动位置：浏览器前进后退恢复原位置，普通进入回到顶部，带 hash 则滚到锚点。'
      }
    ],
    reference: {
      label: 'Vue Router：Route Meta Fields',
      url: 'https://router.vuejs.org/guide/advanced/meta.html'
    },
    code: {
      label: 'src/router/index.js · 收口配置',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import AboutView from '../views/AboutView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView, meta: { title: '首页' } },
  { path: '/about', name: 'about', component: AboutView, meta: { title: '关于' } },
  {
    // 最后一条：接住所有没有匹配上的路径
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
    meta: { title: '页面不存在' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // 浏览器前进/后退时恢复原位置
    if (savedPosition) return savedPosition
    // 带锚点时滚到对应元素
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    // 普通进入新页面，回到顶部
    return { top: 0 }
  }
})

router.afterEach((to) => {
  document.title = to.meta.title || '路由练习'
})

export default router`
    },
    practice: { title: '给关于页加标题并恢复滚动' },
    pitfalls: [
      '把 catch-all 放在路由表最前面。它会抢先匹配所有地址。',
      'scrollBehavior 返回 window.scrollTo。这里应返回位置对象或 Promise。'
    ]
  }
]
