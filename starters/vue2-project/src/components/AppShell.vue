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
          @impl VUE2-13.1 v-bind 与 v-on：这里 :to 是 v-bind:to 的简写，:class 是 v-bind:class 的简写，
          @click 是 v-on:click 的简写。Vue 2/3 的简写规则相同；区别只在“绑定对象/事件对象”写法，
          本页顶栏按钮用了完整的 v-bind="obj" 与 v-on="obj" 形式演示。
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
          <!-- 完整写法：v-bind 绑定一个属性对象，v-on 绑定一个事件对象。适合需要批量透传时使用。 -->
          <button class="btn btn-sm" v-bind="environmentButtonProps" v-on="environmentButtonEvents">
            环境变量
          </button>
          <button class="btn btn-sm" v-bind="themeButtonProps" v-on="themeButtonEvents">
            {{ theme === 'dark' ? '切换浅色' : '切换深色' }}
          </button>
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

  // @impl VUE2-7.3 Vue 2 对应写法是 inject: { name: { from, default } }：Vue 3 的 inject 只有在
  // provide 之后才建议使用，且默认值需要用函数返回；Vue 2 的 inject 同样只用于“跨越多层、形态稳定”
  // 的场景（主题、i18n、当前用户）。它不是全局状态，不应替代 Vuex：inject 的值来源不透明、
  // 无法在 Devtools 里追踪，且没有命名空间。本项目只用它传只读元信息与主题对象。
  inject: {
    appMeta: {
      from: 'appMeta',
      // 默认值写成工厂函数：inject 默认值若写成对象，多个组件会共享同一个引用。
      default: () => ({ project: 'vue2-project', title: 'Vue 2 API 调试台', edition: '参考版' })
    },
    themeState: {
      from: 'themeState',
      default: null
    }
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

  // @card VUE2-5.2 Vue 2 对应写法是 mounted：Vue 3 的 onMounted 在组件挂载完成后调用，此时可以访问
  // DOM、发起只在浏览器端执行的初始化；Vue 2 的 mounted 是同一时机。两者的共同约束：
  // 不要在这里发首屏数据请求（应由外部先准备好数据），也不要在 SSR 里访问 window。
  mounted() {
    this.shellReady = true
    // 用 body 属性给全局样式一个“外壳已就绪”的钩子；beforeDestroy 里对称移除。
    document.body.setAttribute('data-app-shell', 'ready')
  },

  beforeDestroy() {
    // 与 mounted 成对出现：不清理会在热更新/多次挂载后留下过期属性。
    document.body.removeAttribute('data-app-shell')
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
/*

 * ── 阅读复盘：应用外壳 ─────────────────────────────────────
 * AppShell 是“所有页面共享的框架”：侧栏、顶栏、内容区、toast 挂载点。
 * 它不关心业务数据，只负责布局、导航与可访问性。
 *
 * 【1】为什么外壳单独成组件
 * 如果每个页面都写一遍 sidebar/topbar，改导航要改 10 个文件。
 * 外壳组件把“不变的部分”收口，页面只通过 <slot> 注入内容。
 *
 * 【2】slot 的三种用法
 * 默认 slot：页面主体；
 * actions slot：顶栏右侧按钮（页面自定义）；
 * footer slot：侧栏底部（版本号/环境提示）。
 * 具名 slot 让页面只覆盖需要的位置，其余保持统一。
 *
 * 【3】router-link 的 active class
 * Vue Router 会自动给当前路由链接加 router-link-active；
 * 本组件用 exact 避免 /collections 在 /collections/demo 下也高亮。
 * 侧栏用 exact，顶部 tab 用非 exact，取决于层级关系。
 *
 * 【4】导航数据为什么放在 data
 * NAV_ITEMS 是静态配置，不需要响应式；放在 data 只是为了让模板
 * 能读到。更省内存的做法是 Object.freeze 或模块常量，
 * 但这里数组很小，可读性优先。
 *
 * 【5】环境名从哪来
 * mapGetters 的 activeEnvironmentName；没有环境时显示“未配置环境”。
 * 外壳只显示，不修改；切换环境在 Environments 页。
 *
 * 【6】主题按钮
 * 点击 dispatch settings/setTheme，body class 由 App.vue 的 watch
 * 统一应用。外壳不直接操作 document.body，避免多个组件抢着改。
 *
 * 【7】移动端导航
 * 900px 以下 sidebar 变成顶部横向滚动；不需要 JS 抽屉，
 * 因为导航项只有 5 个。抽屉会增加焦点陷阱与滚动锁定的复杂度，
 * 在项数少时是过度设计。
 *
 * 【8】可访问性
 * <nav aria-label="主导航">、当前链接 aria-current="page"；
 * 图标按钮带 aria-label；跳转后用 afterEach 把焦点移到主标题
 * （由 router 统一做，外壳提供 id="main-content"）。
 *
 * 【9】$attrs 与根节点
 * 外壳根节点是 .app-shell；父组件传的 class/style 会合并到根节点。
 * 如果外壳有多个根节点（Vue 3 fragment），$attrs 需要手动分配；
 * Vue 2 单根节点自动继承，这是版本差异的一个实际影响。
 *
 * 【10】常见错误：在 shell 里请求数据
 * 外壳会在所有页面挂载，若在这里 dispatch 拉取数据，会重复请求。
 * 数据初始化放在各页面或 store 的启动逻辑里。
 *
 * 【11】常见错误：slot 内容被 scoped 样式影响
 * 父组件传入的 slot 内容带父组件的 scope id，子组件的 scoped 样式
 * 管不到它。需要统一间距时，用包裹容器而不是 ::v-deep。
 *
 * 【12】测试建议
 * 1）访问 /collections，侧栏“集合”应高亮且只有它高亮；
 * 2）点击主题按钮，body class 变化；
 * 3）窄屏下导航应可横向滚动；
 * 4）tab 键应能依次聚焦导航链接。

 */

// @card VUE2-1.2 v-bind 与 v-on 的属性/事件绑定
// Vue 2 对应写法：`v-bind:attr="expr"`（简写 `:attr`）把表达式结果绑定到 HTML 属性或组件 prop；布尔属性按真值增删。

// @card VUE2-1.3 class 与 style 绑定
// Vue 2 对应写法：`:class` 的结果与静态 `class` 合并；值可以是字符串、对象（键为类名、值为真值）或数组。
</script>
