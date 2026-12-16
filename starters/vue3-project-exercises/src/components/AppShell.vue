<template>
  <!-- [专项卡] 先读专项卡 VUE3-11.4.3、VUE3-12.5.2。 -->
  <div class="app-shell">
    <!--
      侧边导航：固定结构，内容通过 <slot /> 进来，所以这里只管「壳」。
      v-bind 与 v-on：`:to`/`:class` 是 v-bind 简写，`@click` 是 v-on 简写；
      属性绑定值变化会更新 DOM，事件绑定把用户操作送回脚本。
    -->
    <aside class="app-shell__nav" :class="{ 'is-open': navOpen }">
      <RouterLink class="app-shell__brand" to="/">
        <span class="app-shell__brand-mark">◈</span>
        <span>
          <strong>API 调试台</strong>
          <small>Vue 3 练习版</small>
        </span>
      </RouterLink>

      <nav class="app-shell__links" aria-label="主导航">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          class="app-shell__link"
          :class="{ 'is-active': isActive(item.to) }"
          :to="item.to"
          @click="closeNav"
        >
          <span class="app-shell__link-icon" aria-hidden="true">{{ item.icon }}</span>
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="app-shell__foot">
        <p class="app-shell__foot-label">当前环境</p>
        <p class="app-shell__foot-value">{{ activeEnvironmentName }}</p>
        <p class="app-shell__foot-hint">{{ environmentHint }}</p>
        <p class="app-shell__foot-meta">{{ appMeta.name }} v{{ appMeta.version }}</p>
      </div>
    </aside>

    <div class="app-shell__body">
      <header class="app-shell__top">
        <button class="app-shell__toggle" type="button" aria-label="切换导航" @click="toggleNav">☰</button>
        <p class="app-shell__crumb">{{ crumb }}</p>
        <span class="app-shell__clock" :title="'页面每秒刷新一次时间，用来观察 onMounted / onUnmounted 的清理'">
          {{ clock }}
        </span>
      </header>

      <main class="app-shell__main">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
/**
 * 本文件教什么：
 *   1. 用「应用壳 + 默认插槽」组织多页面布局：导航、页头、内容区各司其职。
 *   2. `onMounted` / `onUnmounted` 成对出现：启动的定时器必须在卸载时清掉。
 *   3. 组合式生命周期与选项式生命周期的对应关系。
 * API / 语法最小用法：
 *   ```js
 *   onMounted(() => { timer = setInterval(tick, 1000) })
 *   onUnmounted(() => clearInterval(timer))
 *   ```
 * 在数据流里起什么作用：
 *   纯布局层。它读两个 store（环境名、路由标题）用于展示，不写任何业务数据；
 *   页面内容由父组件 App.vue 通过插槽注入，因此路由切换与它无关。
 * 常见错误：
 *   1. 忘记 clearInterval → 切换页面后定时器仍在跑，时间显示变成多条定时器叠加。
 *   2. 在 setup 顶层直接 `document.querySelector` → 此时 DOM 还没渲染，拿到 null。
 *   3. 把页面内容写死在壳里 → 每个页面都要复制一遍布局。
 *   4. 用 `route.path.startsWith('/settings')` 之外的方式判断激活态 → 子路由不高亮。
 * 相关文件：
 *   src/App.vue（插槽内容的提供方）、src/router/index.js（路由表与 meta.title）、
 *   src/stores/environments.js（环境名）、src/styles.css（.app-shell 系列样式）。
 * 阅读顺序：
 *   App.vue → components/AppShell.vue → router/index.js。
 */

//
// 【十、验收自查】
// 1. 导航切换后高亮跟随路由。
// 2. 环境下拉切换后全局生效。
// 3. 窄屏下导航不溢出。


//
// 【七、外壳的职责】
// 1. 顶部栏：品牌、导航、当前环境。
// 2. 主区域：router-view 渲染页面。
// 3. 外壳不关心页面内部状态。
//
// 【八、环境选择的全局性】
// 1. 环境切换影响所有页面。
// 2. 顶栏显示的当前环境名来自 store。
// 3. 没有变量时给出提示入口。
//
// 【九、练习】
// 1. 顶栏加快捷发送按钮。
// 2. 导航折叠。

// ────────────────────────────────────────────────────────────
// 本文件精读（续）：应用外壳
// 它决定「页面长在哪」，本身不渲染业务内容
// ────────────────────────────────────────────────────────────
//
// 【六、布局结构】
// 1. 外层 grid：左侧栏固定宽，右侧自适应。
// 2. 右侧再分顶部栏与内容区。
// 3. 内容区放 <slot>，路由页面从这里渲染。
// 4. 为什么用 grid 而不是 fixed 定位？
//   fixed 在窄屏移动端很难处理，grid 更稳。
//
// 【七、导航】
// 1. 侧栏列出六个入口：工作台、集合、历史、环境、设置。
// 2. RouterLink 自动加 active 类，当前页高亮。
// 3. 窄屏把侧栏折叠成顶部横向导航。
//
// 【八、环境角标】
// 1. 顶部栏显示当前环境名与变量数。
// 2. 数据来自 useEnvironmentsStore。
// 3. 为什么放在外壳而不是每页？用户随时想知道自己在哪个环境。
//
// 【九、slot 与 provide】
// 1. 默认插槽渲染页面内容。
// 2. App.vue 通过 provide 提供 appMeta，外壳可注入读取。
// 3. 为什么用 provide 而不是 props？跨层级，避免层层透传。
//
// 【十、样式】
// 1. 侧栏底色 --surface，内容区 --bg。
// 2. 顶部栏下边框 --line。
// 3. 内容区最小高度撑满视口。
//
// 【十一、反例】
// 反例一：在外壳里写页面业务
//   问题：所有页面都会带上这段逻辑。
// 反例二：导航用 <a href>
//   问题：整页刷新，路由状态丢失。
//
// 【十二、练习】
// 1. 给侧栏加折叠按钮。
// 2. 在顶部栏加全局搜索。
//
// ────────────────────────────────────────────────────────────

import { computed, inject, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import { useEnvironmentsStore } from '@/stores/environments'

// ---------------------------------------------------------------------------
// 本文件保留实现的知识卡（对照参考版阅读）
// @card VUE3-8.1.1 — 默认插槽：AppShell 只提供布局，页面由 App.vue 塞进 <slot />，插槽内容在父作用域编译
// @card VUE3-10.1.2 — 模板里 v-bind 简写（:to / :class）与 v-on 简写（@click）的对应
// ---------------------------------------------------------------------------
// 显式命名：script setup 默认用文件名推名，这里演示与 1.2.3 的关系（该卡在 AppButton.vue 实现）。
defineOptions({ name: 'AppShell' })

const route = useRoute()
const environments = useEnvironmentsStore()

/**
 * 接收 App.vue 用 provide('appMeta', …) 注入的应用元信息，只用于侧栏底部的版本展示。
 * inject 的第二个参数是默认值：即使单独挂载 AppShell（例如组件测试）而外层没有
 * provide，也不会报错，只是拿到的是一份兜底对象。
 */
const appMeta = inject('appMeta', { name: 'Vue 3 API 调试台', version: '1.0.0' })

// 移动端（窄屏）导航抽屉的开合状态。
const navOpen = ref(false)
// 页头时钟文本，由定时器每秒更新。
const clock = ref('')
// 定时器句柄放在 setup 作用域，onMounted 写入、onUnmounted 读取同一个引用。
let clockTimer = null

const navItems = [
  { to: '/', label: '工作台', icon: '◎' },
  { to: '/collections', label: '集合', icon: '▤' },
  { to: '/history', label: '历史', icon: '↺' },
  { to: '/environments', label: '环境变量', icon: '⚙' },
  { to: '/settings/general', label: '设置', icon: '⌘' },
]

// 面包屑直接用路由 meta.title，路由表里每个页面都写了，避免页面自己再维护一份标题。
const crumb = computed(() => route.meta?.title ?? '工作台')

const activeEnvironmentName = computed(() => environments.active?.name ?? '未选择环境')

const environmentHint = computed(() =>
  environments.hasNoVariables() ? '当前环境没有变量，{{ }} 占位不会替换' : 'URL 里的 {{变量名}} 会替换为这里的值',
)

/**
 * 判断导航项是否处于激活态。
 * 为什么根路径要单独判断：`'/'.startsWith('/')` 恒为真，所有页面都会高亮工作台。
 */
function isActive(to) {
  if (to === '/') return route.path === '/'
  return route.path === to || route.path.startsWith(`${to}/`)
}

function toggleNav() {
  navOpen.value = !navOpen.value
}

function closeNav() {
  navOpen.value = false
}

// TODO [阶段 9 · 生命周期与清理] @todo VUE3-5.1.1
// 目标：页面加载时启动每秒刷新的时钟，理解「DOM 就绪之后才做副作用」
// 输入：setInterval 回调；onMounted 的注册时机
// 输出：clock 每秒更新一次，页头时间随之跳动
// 验收：页头时间每秒变化；在 setup 顶层直接 document.querySelector 会拿到 null（对照实验）
// 提示：onMounted 在本组件 DOM 插入文档之后执行；句柄存到 setup 作用域变量里
//
// 占位实现：只在挂载时取一次时间，没有定时器。
onMounted(() => {
  clock.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })
})

// TODO [阶段 9 · 生命周期与清理] @todo VUE3-5.1.5
// 目标：卸载时清掉定时器，并理解组合式生命周期与选项式 mounted/destroyed 的对应
// 输入：onUnmounted 回调里读取挂载阶段写入的 clockTimer
// 输出：clearInterval 后时钟停止，不留下悬挂的定时器
// 验收：路由来回切换多次，定时器数量不增长（DevTools Performance 可查）；控制台无警告
// 提示：onMounted ↔ mounted，onUnmounted ↔ unmounted（Vue 2 的 destroyed）；创建与清理要成对
//
// 占位实现：没有任何清理逻辑，等 TODO 5.1.1 的定时器补上后再一起清理。
onUnmounted(() => {})
</script>

<style scoped>
/* 布局细节放在全局 styles.css，这里只覆盖壳自身的滚动容器行为。 */
.app-shell__main {
  min-height: 0;
  overflow-y: auto;
}
</style>
