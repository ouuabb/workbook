// Vue Router 课程的配套页面。
// 键名是 lessons.js 里的 slug；页面会把它们渲染成“配套文件”。
export default {
  'router-setup': [
    {
      label: 'src/views/HomeView.vue',
      lang: 'vue',
      source: `<template>
  <section>
    <h1>首页</h1>
    <!-- RouterLink 会被渲染成可访问的链接；点击时只更新视图 -->
    <RouterLink to="/about">去关于页</RouterLink>
  </section>
</template>

<script setup>
// 这一节只验证导航，不需要额外逻辑
</script>`
    },
    {
      label: 'src/views/AboutView.vue',
      lang: 'vue',
      source: `<template>
  <!-- 配套页面：由 /about 路由渲染 -->
  <section>
    <h1>关于页</h1>
    <p>这个组件由 /about 路由渲染。</p>
    <RouterLink to="/">回到首页</RouterLink>
  </section>
</template>`
    }
  ],

  'dynamic-routes': [
    {
      label: 'src/views/UserView.vue',
      lang: 'vue',
      source: `<script setup>
// props: true 后，路由参数会作为 id 传进来
const props = defineProps({
  id: { type: String, required: true }
})

// 真正项目在这里用 props.id 请求详情；这里只展示参数
</script>

<template>
  <section>
    <h1>用户 {{ props.id }}</h1>
    <!-- 用 params 生成下一条同类地址，避免写死 -->
    <RouterLink :to="'/users/' + (Number(props.id) + 1)">
      下一个用户
    </RouterLink>
  </section>
</template>`
    }
  ],

  'nested-routes': [
    {
      label: 'src/views/SettingsView.vue',
      lang: 'vue',
      source: `<template>
  <section>
    <h1>设置</h1>
    <!-- 子路由自己的导航，放在父级布局里 -->
    <nav>
      <RouterLink to="/settings/profile">个人资料</RouterLink>
      <RouterLink to="/settings/security">安全</RouterLink>
    </nav>
    <!-- 关键：子路由页面渲染在这里 -->
    <RouterView />
  </section>
</template>`
    },
    {
      label: 'src/views/ProfileView.vue',
      lang: 'vue',
      source: `<template>
  <!-- 嵌套子路由：渲染在 SettingsView 的 RouterView 里 -->
  <section>
    <h2>个人资料</h2>
    <p>这是 /settings/profile 的子路由页面。</p>
  </section>
</template>`
    },
    {
      label: 'src/views/SecurityView.vue',
      lang: 'vue',
      source: `<template>
  <!-- 嵌套子路由：父级布局保持不变 -->
  <section>
    <h2>安全设置</h2>
    <p>父级布局不变，只有这个出口的内容在切换。</p>
  </section>
</template>`
    }
  ],

  'programmatic-navigation': [
    {
      label: 'src/router/index.js',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import SearchView from '../views/SearchView.vue'

const routes = [
  {
    path: '/search',
    name: 'search',
    component: SearchView
  }
]

// 命名路由让跳转不依赖手写 URL
export default createRouter({
  history: createWebHistory(),
  routes
})`
    }
  ],

  'lazy-loading': [
    {
      label: 'src/views/HomeView.vue',
      lang: 'vue',
      source: `<template>
  <!-- 懒加载示例：这个组件只在进入 /about 时下载 -->
  <section>
    <h1>首页</h1>
    <RouterLink to="/about">打开关于页</RouterLink>
  </section>
</template>`
    },
    {
      label: 'src/views/AboutView.vue',
      lang: 'vue',
      source: `<template>
  <!-- 懒加载目标页 -->
  <section>
    <h1>关于页</h1>
    <p>这个组件的代码在首次进入 /about 时才加载。</p>
    <RouterLink to="/">回首页</RouterLink>
  </section>
</template>`
    }
  ],

  'global-guards': [
    {
      label: 'src/auth.js',
      lang: 'js',
      source: `import { ref } from 'vue'

// 练习用的最小登录状态；真实项目应放进受控的状态层
export const isLoggedIn = ref(false)`
    },
    {
      label: 'src/views/HomeView.vue',
      lang: 'vue',
      source: `<template>
  <!-- 公开页面；受保护页面是 /dashboard -->
  <section>
    <h1>首页</h1>
    <RouterLink to="/dashboard">进入控制台</RouterLink>
  </section>
</template>`
    },
    {
      label: 'src/views/DashboardView.vue',
      lang: 'vue',
      source: `<template>
  <!-- 全局守卫保护的目标页 -->
  <section>
    <h1>控制台</h1>
    <p>只有登录后才能看到这个页面。</p>
    <RouterLink to="/">回首页</RouterLink>
  </section>
</template>`
    },
    {
      label: 'src/views/LoginView.vue',
      lang: 'vue',
      source: `<script setup>
import { useRoute, useRouter } from 'vue-router'
import { isLoggedIn } from '../auth'

const route = useRoute()
const router = useRouter()

function login() {
  isLoggedIn.value = true
  // 只接受站内路径，避免把用户送到外部地址
  const target = String(route.query.redirect || '/dashboard')
  const safe = target.startsWith('/') && !target.startsWith('//') ? target : '/dashboard'
  router.replace(safe)
}
</script>

<template>
  <section>
    <h1>登录（模拟）</h1>
    <p>这里没有真实账号，只把 isLoggedIn 设为 true。</p>
    <button @click="login">登录并回到原页面</button>
  </section>
</template>`
    }
  ],

  'route-guards': [
    {
      label: 'src/views/EditView.vue',
      lang: 'vue',
      source: `<script setup>
import { ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'

const text = ref('')
const saved = ref(true)

function markDirty() {
  saved.value = false
}

function save() {
  saved.value = true
}

// 离开当前组件之前触发；返回 false 会取消导航
onBeforeRouteLeave(() => {
  if (saved.value) return true
  return window.confirm('还有未保存的内容，确定离开？')
})
</script>

<template>
  <section>
    <h1>编辑页</h1>
    <textarea v-model="text" placeholder="输入一些内容" @input="markDirty" />
    <button @click="save">保存</button>
    <RouterLink to="/">回首页</RouterLink>
  </section>
</template>`
    },
    {
      label: 'src/views/HomeView.vue',
      lang: 'vue',
      source: `<template>
  <section>
    <h1>首页</h1>
    <!-- allow=1 才会通过路由独享守卫 -->
    <RouterLink to="/edit?allow=1">进入编辑页</RouterLink>
  </section>
</template>`
    }
  ],

  'meta-scroll-404': [
    {
      label: 'src/views/HomeView.vue',
      lang: 'vue',
      source: `<template>
  <!-- meta 示例首页 -->
  <section>
    <h1>首页</h1>
    <RouterLink to="/about">去关于页</RouterLink>
  </section>
</template>`
    },
    {
      label: 'src/views/AboutView.vue',
      lang: 'vue',
      source: `<template>
  <!-- meta.title 会写进浏览器标题 -->
  <section>
    <h1>关于页</h1>
    <p>路由 meta 会决定浏览器标题。</p>
    <RouterLink to="/">回首页</RouterLink>
  </section>
</template>`
    },
    {
      label: 'src/views/NotFoundView.vue',
      lang: 'vue',
      source: `<template>
  <!-- catch-all 路由的兜底页面 -->
  <section>
    <p>404</p>
    <h1>这一页不存在</h1>
    <RouterLink to="/">回到首页</RouterLink>
  </section>
</template>`
    }
  ]
}
