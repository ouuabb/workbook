// Vue Router 逐节练习模板：只留 TODO，把关键的一两行补上就能验证。
// 可以直接复制到 starter；页面会读取这里的 title、focus、steps 和 checks。
export const practices = {
  'router-setup': {
    title: '让两个页面切换起来',
    focus: '只补路由表里的 About 路由，以及 App 里的两个链接。',
    scaffold: {
      label: 'src/router/index.js',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
// TODO 1：导入 AboutView

const routes = [
  { path: '/', name: 'home', component: HomeView }
  // TODO 2：补 /about 路由，并给它 name: 'about'
]

export default createRouter({
  history: createWebHistory(),
  routes
})

// 还需要在 App.vue 里放 RouterLink 和 RouterView`
    },
    steps: [
      '补两条 TODO，让 /about 能匹配 AboutView。',
      '在 App.vue 放两个 RouterLink 和一个 RouterView。',
      '点击链接，确认地址变化但页面不整页刷新。'
    ],
    checks: [
      '访问 /about 能看到 AboutView。',
      '点击导航时浏览器没有刷新整页。'
    ],
    answer: '补 `import AboutView` 和 `{ path: "/about", name: "about", component: AboutView }`。'
  },

  'dynamic-routes': {
    title: '给详情路由加参数',
    focus: '只补动态段和 props: true。',
    scaffold: {
      label: 'src/router/index.js',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import UserView from '../views/UserView.vue'

const routes = [
  // TODO 1：把路径改成 /users/:id
  // TODO 2：开启 props，把 id 直接传给 UserView
  { path: '/users', name: 'user', component: UserView }
]

export default createRouter({
  history: createWebHistory(),
  routes
})`
    },
    steps: [
      '改路径为 /users/:id，并开启 props。',
      '在 UserView 里用 defineProps 接收 id。',
      '访问 /users/42，确认页面显示 42。'
    ],
    checks: [
      '访问 /users/42 时组件收到 id="42"。',
      '刷新页面后仍显示 42。'
    ],
    answer: '写 `{ path: "/users/:id", name: "user", component: UserView, props: true }`。'
  },

  'nested-routes': {
    title: '给设置页补一个子路由',
    focus: '只补 children 和父组件的 RouterView。',
    scaffold: {
      label: 'src/router/index.js',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import SettingsView from '../views/SettingsView.vue'
import ProfileView from '../views/ProfileView.vue'

const routes = [
  {
    path: '/settings',
    component: SettingsView,
    // TODO 1：设置默认子路由，重定向到 settings-profile
    // TODO 2：补一个 security 子路由
    children: [
      { path: 'profile', name: 'settings-profile', component: ProfileView }
    ]
  }
]

export default createRouter({
  history: createWebHistory(),
  routes
})`
    },
    steps: [
      '补空子路径的 redirect 和 security 子路由。',
      '在 SettingsView 的导航下面放 RouterView。',
      '在 /settings/profile 和 /settings/security 之间切换。'
    ],
    checks: [
      '访问 /settings 会自动进入 profile。',
      '切换子页时父级设置布局不消失。'
    ],
    answer: 'children 里加 `{ path: "", redirect: { name: "settings-profile" } }` 和 `{ path: "security", name: "settings-security", component: SecurityView }`。'
  },

  'programmatic-navigation': {
    title: '用 query 保存搜索词',
    focus: '只补 useRouter 和一次命名路由跳转。',
    scaffold: {
      label: 'src/views/SearchView.vue',
      lang: 'vue',
      source: `<script setup>
import { ref } from 'vue'
// TODO 1：导入 useRouter
import { useRoute } from 'vue-router'

const route = useRoute()
// TODO 2：创建 router
const keyword = ref(String(route.query.q || ''))

function submit() {
  // TODO 3：跳到命名路由 search，把 keyword 写进 query
}
</script>

<template>
  <form @submit.prevent="submit">
    <input v-model.trim="keyword" />
    <button type="submit">搜索</button>
  </form>
</template>`
    },
    steps: [
      '补 useRouter、router 和跳转。',
      '提交后检查地址是否变成 /search?q=关键词。',
      '刷新页面，确认关键词能从 query 恢复。'
    ],
    checks: [
      '跳转使用命名路由和 query 对象，没有手拼 URL。',
      '刷新后输入框仍显示关键词。'
    ],
    answer: '用 `router.push({ name: "search", query: { q: keyword.value } })`。'
  },

  'lazy-loading': {
    title: '把关于页拆成独立 chunk',
    focus: '只改 component 的加载方式。',
    scaffold: {
      label: 'src/router/index.js',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import AboutView from '../views/AboutView.vue'

const routes = [
  { path: '/', component: HomeView },
  // TODO：改成动态 import，让 About 首次进入时才加载
  { path: '/about', component: AboutView }
]

export default createRouter({
  history: createWebHistory(),
  routes
})`
    },
    steps: [
      '把 AboutView 的静态导入删掉。',
      '把 component 改成 `() => import(...)`。',
      '运行构建，观察是否多出独立 chunk。'
    ],
    checks: [
      'About 组件不再进入首屏入口包。',
      '第一次访问 /about 时仍能正常显示。'
    ],
    answer: '写 `{ path: "/about", component: () => import("../views/AboutView.vue") }`。'
  },

  'global-guards': {
    title: '拦住未登录用户',
    focus: '只补 meta 标记和 beforeEach 重定向。',
    scaffold: {
      label: 'src/router/index.js',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import { isLoggedIn } from '../auth'
import DashboardView from '../views/DashboardView.vue'
import LoginView from '../views/LoginView.vue'

const routes = [
  // TODO 1：给控制台加 meta.requiresAuth
  { path: '/dashboard', name: 'dashboard', component: DashboardView },
  { path: '/login', name: 'login', component: LoginView }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// TODO 2：未登录且目标需要登录时，重定向到 login，并带上 redirect
router.beforeEach((to) => {
  return true
})

export default router`
    },
    steps: [
      '给 /dashboard 加 meta.requiresAuth。',
      '补 beforeEach 的重定向逻辑。',
      '退出登录后访问 /dashboard，再登录，确认回到原地址。'
    ],
    checks: [
      '未登录访问 /dashboard 会到 /login?redirect=/dashboard。',
      '登录页本身不会被守卫拦住，不出现死循环。'
    ],
    answer: '`if (to.meta.requiresAuth && !isLoggedIn.value) return { name: "login", query: { redirect: to.fullPath } }`。'
  },

  'route-guards': {
    title: '给编辑页加进入和离开检查',
    focus: '只补 beforeEnter 和 onBeforeRouteLeave。',
    scaffold: {
      label: 'src/router/index.js',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import EditView from '../views/EditView.vue'

const routes = [
  {
    path: '/edit',
    component: EditView,
    // TODO 1：只有 to.query.allow === '1' 才放行，否则回首页
    beforeEnter: (to) => true
  }
]

export default createRouter({
  history: createWebHistory(),
  routes
})

// 组件内还需要 TODO 2：onBeforeRouteLeave 拦截未保存内容`
    },
    steps: [
      '补 beforeEnter，拒绝时返回 { name: "home" }。',
      '在 EditView 里加 onBeforeRouteLeave。',
      '修改输入后点返回，确认出现离开确认。'
    ],
    checks: [
      '不带 allow=1 时进不了编辑页。',
      '未保存时离开会取消导航，保存后能正常离开。'
    ],
    answer: '`beforeEnter: (to) => to.query.allow === "1" ? true : { name: "home" }`；组件内用 `onBeforeRouteLeave(() => saved.value || window.confirm("确定离开？"))`。'
  },

  'meta-scroll-404': {
    title: '给路由补标题、404 和滚动',
    focus: '只补 meta.title、catch-all 和 scrollBehavior。',
    scaffold: {
      label: 'src/router/index.js',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const routes = [
  // TODO 1：给首页加 meta.title
  { path: '/', name: 'home', component: HomeView }
  // TODO 2：补 catch-all 路由，指向 NotFoundView
]

const router = createRouter({
  history: createWebHistory(),
  routes
  // TODO 3：补 scrollBehavior
})

router.afterEach((to) => {
  // TODO 4：把 meta.title 写到 document.title
})

export default router`
    },
    steps: [
      '补 meta、catch-all 和标题更新。',
      '补 scrollBehavior，让普通导航回到顶部。',
      '访问一个不存在的路径，再点返回。'
    ],
    checks: [
      '未知路径显示 404，而不是首页。',
      '换页后浏览器标题跟着变，普通导航回到顶部。'
    ],
    answer: 'catch-all 用 `/:pathMatch(.*)*`；scrollBehavior 普通导航返回 `{ top: 0 }`，有 savedPosition 时返回它。'
  }
}
