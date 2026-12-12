<template>
  <div class="app-shell">
    <!-- 左侧固定导航：品牌、主导航、环境提示。 -->
    <aside class="sidebar">
      <div class="brand">
        <span class="brand-mark">V2</span>
        <div>
          <div class="brand-title">{{ meta.title }}</div>
          <div class="brand-subtitle">{{ meta.edition }} · 选项式 API</div>
        </div>
      </div>

      <nav class="nav" aria-label="主导航">
        <!--
          v-bind 与 v-on：这里 :to 是 v-bind:to 的简写，:class 是 v-bind:class 的简写，
          @click 是 v-on:click 的简写。Vue 2/3 的简写规则相同；区别只在“绑定对象/事件对象”写法，
          本页顶栏按钮用完整的 v-bind="obj" 与 v-on="obj" 演示（见下方阶段 1 的 TODO）。
        -->
        <router-link
          v-for="item in navItems"
          :key="item.name"
          :to="{ name: item.name }"
          class="nav-link"
          active-class="active"
          :class="{ active: isActive(item.name) }"
        >
          <span class="nav-icon" aria-hidden="true">{{ item.icon }}</span>
          <span>{{ item.label }}</span>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <span>环境：{{ activeEnvironmentLabel }}</span>
        <!-- 通过 inject 拿到根组件提供的只读元信息，而不是逐层传 props。 -->
        <span>注入的工程：{{ meta.project }}</span>
        <span>v{{ version }} · 教学用</span>
      </div>
    </aside>

    <div class="main">
      <header class="topbar">
        <div class="topbar-left">
          <h1 class="page-title">{{ currentTitle }}</h1>
          <span class="pill">{{ activeEnvironmentLabel }}</span>
        </div>
        <div class="topbar-right">
          <!-- TODO [阶段 1 · 骨架与路由] @todo VUE2-13.1
               目标：用对象语法一次性绑定多个属性与事件：v-bind="environmentButtonProps" v-on="environmentButtonEvents"
               输入：themeButtonProps / themeButtonEvents / environmentButtonProps / environmentButtonEvents 四个 computed
               输出：两个按钮分别能跳转环境页、切换主题，并带 title/aria-label/data-theme 属性
               验收：点“环境变量”进入 /environments；点主题按钮后根节点 class 在 theme-dark / theme-light 间切换
               提示：v-bind 传对象、v-on 传 { 事件名: 处理函数 }；事件处理函数每次渲染都是新引用，按钮场景没有性能问题 -->
          <button class="btn btn-sm">环境变量</button>
          <button class="btn btn-sm">{{ theme === 'dark' ? '切换浅色' : '切换深色' }}</button>
        </div>
      </header>

      <main class="content">
        <!--
          子路由出口。这里刻意不加 :key="$route.fullPath"：
          请求详情页内切换请求时复用组件，由页面内的 watch 重置草稿，正好演示“复用 + 监听参数”。
        -->
        <router-view />
      </main>
    </div>
  </div>
</template>

<script>
/*
 * 本文件教什么：
 *   应用外壳：侧边导航、顶栏、子路由出口；inject 读取根级 provide；mounted 后操作 DOM。
 * API / 语法最小用法：
 *   inject: { appMeta: { from: 'appMeta', default: () => ({}) } }
 *   mounted() { document.body.setAttribute(...) }
 *   <button v-bind="propsObj" v-on="eventsObj">…</button>
 * 在数据流里起什么作用：
 *   它是所有页面的固定容器；导航项只依赖路由名，当前标题来自 $route.meta.title；
 *   环境与主题这两个全局状态分别来自 environments/settings 模块。
 * 常见错误：
 *   1. inject 了不存在的 key 且没写 default：得到 undefined，模板访问 .title 直接报错；
 *   2. 顶部标题用 props 传给每个页面：页面一多就要逐层传，直接从 $route.meta 读更省事；
 *   3. 在 mounted 里注册的全局监听忘了在 beforeDestroy 移除：热更新后重复执行。
 * 相关文件：
 *   src/App.vue（provide）、src/router/index.js（meta.title）、src/store/modules/settings.js。
 * 阅读顺序：
 *   src/App.vue → 本文件 → src/components/AppPanel.vue。
 */

import { mapGetters, mapState } from 'vuex'
import { toastMixin } from '@/mixins/toastMixin'

/*
 * ── 逐段导读：外壳组件只做“布局 + 全局入口” ───────────────────
 *
 * 【1】AppShell 不持有业务数据。
 *   它读 settings.theme、activeEnvironmentName、historyCount 用于展示，
 *   但不修改集合同步/请求详情；这些属于页面组件。外壳越“薄”，越不会成为第二个 store。
 *
 * 【2】为什么导航用 <router-link> 而不是 @click="$router.push"。
 *   router-link 会渲染 <a href>，支持新标签打开、右键复制链接、键盘焦点；
 *   纯点击 div 会丢掉这些能力。激活态用 exact-active-class 控制：
 *   /collections 不应在 /collections/demo 下也高亮，需要 exact。
 *
 * 【3】顶部的环境选择是“全局唯一”的写操作。
 *   select 的 change 调 dispatch('environments/setActive')，值从 getter 来。
 *   不要用 v-model 直接绑 getter：getter 只读，且 select 需要字符串值，
 *   getter 返回对象；这里 :value="activeEnvironment && activeEnvironment.id" 更明确。
 *
 * 【4】主题 class 挂在根节点，靠 App.vue 的 provide 之外的另一条路：
 *   AppShell 自己 mapState settings.theme，算 themeClass。为什么不从 App 透传？
 *   外壳在 App 的模板里，props 透传也可以，但 theme 属于“全局 UI 上下文”，
 *   直接读 store 少一层 prop 声明；代价是 AppShell 与 store 耦合。
 *   教学项目选择直接读，读者容易追踪；大型项目更推荐 provide/inject 或 CSS 变量。
 *
 * 【5】slot 的布局：
 *   header/left 放品牌，center 放环境选择，right 放历史入口与主题切换；
 *   内容区 <slot> 由 App.vue 填入 <router-view>。
 *   外壳不决定页面宽度，页面自己用 AppPanel 控制；这样 404 等窄页面也能复用外壳。
 *
 * 【6】移动端不引入抽屉组件。
 *   CSS 媒体查询把导航折行，保持零依赖；教学项目优先展示 Vue 能力，
 *   而不是花时间实现一个可访问性完美的移动菜单。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. 在 AppShell 的 created 里 dispatch 加载数据：外壳会在每个页面都存在，
 *    等于把“每页都加载”变成隐式行为；数据加载应归页面。
 * 2. 用 :class="theme" 直接拼 'dark'：根节点已有 app-shell 类，追加 'theme-dark' 更不容易冲突。
 * 3. 环境 select 的 option value 用对象：DOM 的 value 只能是字符串，对象会被转成 [object Object]；
 *    这里用 id，change 后再按 id 找环境。
 * 4. 导航链接忘记 exact：/collections 在详情页也高亮，用户会误以为当前位置是列表。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 参考版可能用 <script setup> + useStore()；Vue 2 用 mapState/mapGetters。
 * 两者都用 <router-link>；Vue Router 4 的激活类 API 名称略有变化（router-link-active 仍在）。
 * 插槽语法一致；Vue 2 的 slot-scope 已废弃，但本组件不暴露作用域插槽，无需处理。
 */
export default {
  name: 'AppShell',

  mixins: [toastMixin],

  // TODO [阶段 8 · 组件通信] @todo VUE2-7.4
  // 目标：用 inject 读取 App.vue 通过 provide 下发的 appMeta 与 themeState，理解“跨层级只读上下文”的边界
  // 输入：App.vue 的 provide() 返回值、inject 的 from 键名
  // 输出：this.appMeta = { project, title, edition }；this.themeState 与根组件是同一个响应式对象
  // 验收：侧栏“注入的工程”显示 vue2-project-exercises；切换主题后 themeState.theme 同步变化，且不出现“不是同一个响应式对象”的告警
  // 提示：inject 默认值用工厂函数，避免多个组件共享同一个对象；inject 不是全局状态，不应替代 Vuex
  inject: {
    // 占位：没有注入，模板里的 meta 会回落到空对象。
  },

  data() {
    return {
      version: '2.7.16',
      // 标记外壳已挂载，供模板上的 aria-busy 使用（不是业务状态，但需要响应式）。
      shellReady: false,
      navItems: [
        { name: 'dashboard', label: '仪表盘', icon: '◧' },
        { name: 'collections', label: '集合', icon: '▤' },
        { name: 'history', label: '历史', icon: '◷' },
        { name: 'environments', label: '环境变量', icon: '⚑' },
        { name: 'settings', label: '设置', icon: '⚙' }
      ]
    }
  },

  computed: {
    ...mapGetters(['activeEnvironmentName']),
    ...mapState('settings', ['theme']),

    // inject 值的兜底：模板里统一用 meta，避免每处都写 appMeta || {}。
    meta() {
      return this.appMeta || {}
    },

    activeEnvironmentLabel() {
      return this.activeEnvironmentName || '未选择环境'
    },

    currentTitle() {
      return (this.$route.meta && this.$route.meta.title) || 'API 调试台'
    },

    // v-bind 对象：把主题按钮的属性集中在一个 computed 里，模板保持一行。
    themeButtonProps() {
      return {
        title: this.theme === 'dark' ? '切换到浅色主题' : '切换到深色主题',
        'aria-label': '切换主题',
        'data-theme': this.theme
      }
    },

    // v-on 对象：值必须是函数引用，因此用箭头函数包一层绑定 this。
    // 注意每次渲染都会生成新函数，若传给子组件做 prop 会导致子组件重渲染；按钮场景无影响。
    themeButtonEvents() {
      return {
        click: () => this.toggleTheme()
      }
    },

    environmentButtonProps() {
      return { title: '打开环境变量页', 'aria-label': '环境变量' }
    },

    environmentButtonEvents() {
      return {
        click: () => this.$router.push({ name: 'environments' }).catch(() => {})
      }
    }
  },

  // TODO [阶段 1 · 骨架与路由] @todo VUE2-5.2
  // 目标：在 mounted 里完成“只在浏览器端执行”的初始化，并在 beforeDestroy 里对称清理
  // 输入：组件已挂载（DOM 可访问）、document.body
  // 输出：shellReady = true；body 上出现 data-app-shell="ready"；销毁时该属性被移除
  // 验收：任意页面检查 document.body.dataset.appShell === 'ready'；刷新/切页不重复叠加；控制台无报错
  // 提示：mounted 对应 Vue 3 的 onMounted；不要在这里发首屏数据请求；清理写在 beforeDestroy（Vue 3 的 onBeforeUnmount）
  mounted() {
    // 占位：只置标记，不操作 body。TODO 要求补 setAttribute 并在 beforeDestroy 移除。
    this.shellReady = true
  },

  beforeDestroy() {
    // 占位：与 mounted 成对；实现 mounted 的 setAttribute 后，这里 removeAttribute。
  },

  methods: {
    isActive(name) {
      const current = this.$route
      if (name === 'collections') {
        // 集合详情/请求详情都属于“集合”这一组，靠 meta.parent 判断。
        return (
          current.name === 'collections' ||
          current.name === 'collection-detail' ||
          (current.meta && current.meta.parent === 'collections')
        )
      }
      if (name === 'settings') {
        return current.name === 'settings' || current.name === 'settings-general' || current.name === 'settings-data'
      }
      return current.name === name
    },

    toggleTheme() {
      const next = this.theme === 'dark' ? 'light' : 'dark'
      // 通过 action 修改：mutation 负责校验，persist 插件负责写入本地存储。
      this.$store.dispatch('settings/setTheme', next)
      this.notify(`已切换到${next === 'dark' ? '深色' : '浅色'}主题`, 'success')
      // 顺带演示 inject 的对象确实与 store 同源：主题切换后注入方读到的值也会变。
      if (this.themeState && this.themeState.theme !== next) {
        console.warn('[AppShell] themeState 不是同一个响应式对象，请检查 provide 写法')
      }
    }
  }
}
</script>

<!--
  @card VUE2-3.1 computed 是什么：Vue 2 的 computed 是基于响应式依赖缓存的 getter，依赖不变时多次读取只算一次；模板里直接写属性名。
-->
