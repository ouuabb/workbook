<template>
  <div id="app-root" class="app-root" :class="themeClass" :data-density="density">
  <!--
    @impl VUE2-10.1 单文件组件三块：template 描述视图、script 描述逻辑、style 描述样式（本项目样式统一放在
    src/styles.css，所以这里没有 style 块，但仍是 SFC）。Vue 3 与 Vue 2 的 SFC 结构一致，
    区别在于 script 里写组合式 API 还是选项式 API。
  -->

    <!-- AppShell 负责“侧边栏 + 顶栏 + 内容区”的固定布局；ToastHost 是全局提示出口。 -->
    <AppShell />
    <ToastHost />
  </div>
</template>

<script>
/*
 * 本文件教什么：
 *   根组件的选项式写法、provide 注入根级配置、主题 class 如何驱动整站换肤。
 * API / 语法最小用法：
 *   provide() { return { appMeta: {...}, themeState: this.$store.state.settings } }
 *   <div :class="themeClass" :data-density="density">
 * 在数据流里起什么作用：
 *   store.settings.theme → computed.themeClass → 根节点 class → CSS 变量整体切换；
 *   provide 把只读的应用元信息与“响应式设置对象”交给深层组件，避免逐层 props。
 * 常见错误：
 *   1. provide 返回 this（组件实例本身）：注入方拿到的是实例，模板里容易误改；
 *   2. provide 里放 `theme: this.theme` 这样的值拷贝：theme 变化后注入值不会更新；
 *   3. 在 App 的 style 里写 scoped：根节点的子组件样式不会受 scoped 影响（本文件因此把样式放全局）。
 * 相关文件：
 *   src/styles.css（CSS 变量）、src/components/AppShell.vue（注入 appMeta）、src/store/modules/settings.js。
 * 阅读顺序：
 *   src/main.js → 本文件 → src/components/AppShell.vue。
 */

import { mapState } from 'vuex'
import AppShell from '@/components/AppShell.vue'
import ToastHost from '@/components/ToastHost.vue'

// @card VUE2-10.1 Vue 2 对应写法是 <script> + export default {}：Vue 3 的 <script setup> 是一种编译期语法糖，
// 顶层变量/函数自动暴露给模板，组件自动注册；Vue 2 没有这个糖，必须写普通 <script>，
// 显式 export default 选项对象，并在 components 里注册子组件。两者都是 SFC，只是 script 的写法不同。
export default {
  // @card VUE2-4.10 Vue 2 对应写法是 name 选项：Vue 3 的 defineOptions({ name: 'App' }) 用于在 script setup 中
  // 声明组件名；Vue 2 直接在选项里写 name，它会影响：1) Vue Devtools 中的组件树名称；
  // 2) 递归组件（组件模板里引用自身）的解析；3) keep-alive 的 include/exclude 匹配。
  name: 'App',

  // @card VUE2-4.10 Vue 2 对应写法是 components 选项 + 选项式暴露：<script setup> 是编译期语法糖，
  // 顶层 import 的组件自动注册、顶层绑定自动暴露给模板，不需要 return；普通 <script> 里 Vue 2
  // 必须显式写 components: { AppShell, ToastHost }，data/computed/methods 则靠选项声明自动暴露。
  // 少了 components 注册，模板里的 <AppShell> 会被当成未知元素，控制台警告 "Unknown custom element"。
  components: {
    AppShell,
    ToastHost
  },

  // @impl VUE2-5.1 Vue 2 对应写法是选项式生命周期钩子：Vue 3 的组合式钩子是 onBeforeMount/onMounted/
  // onBeforeUpdate/onUpdated/onBeforeUnmount/onUnmounted；Vue 2 的八个钩子是
  // beforeCreate（data 未初始化）→ created（data/methods 可用，DOM 未生成）→ beforeMount → mounted（DOM 可用）
  // → beforeUpdate → updated → beforeDestroy → destroyed。本文件只用 created 做一次只读初始化，
  // 不在这里发请求（首屏请求属于具体页面，放页面的 created 更合适）。
  created() {
    // 根实例创建完成后记录启动时间，供仪表盘的“会话信息”展示。
    // 只写一次，故不需要放进响应式 data。
    this.sessionStartedAt = new Date().toISOString()
  },

  // provide 与 inject 的选项式写法：provide 是一个返回对象的函数，不是对象本身。
  // 用函数是为了能访问 this（Vue 2 也支持对象写法，但对象写法拿不到实例数据）。
  provide() {
    return {
      // 应用元信息：本项目是教学项目，给页脚/关于面板展示用。
      appMeta: {
        project: 'vue2-project',
        title: 'Vue 2 API 调试台',
        edition: '参考版'
      },
      // 关键：这里传的是 store 里的同一个响应式对象，不是 this.theme 的值拷贝。
      // 注入方读取 injected.themeState.theme 时，依赖会被收集，主题切换能实时反映；
      // 若写成 { theme: this.theme }，对象字面量在 provide 时求值一次，之后永远不变。
      themeState: this.$store.state.settings
    }
  },

  computed: {
    // mapState 把 store 字段映射成同名 computed；展开后 this.theme 就是 store.state.settings.theme，
    // 且随 store 变化自动更新（相当于 Vue 3 的 computed(() => store.state.settings.theme)）。
    ...mapState('settings', ['theme', 'density']),

    // 主题 class：把状态值映射成 CSS 类名，样式层只认 class，不认主题字符串。
    themeClass() {
      return `theme-${this.theme}`
    }
  }
}
/*

 * ── 阅读复盘：根组件 ───────────────────────────────────────
 * App 是唯一直接持有全局主题状态的地方：它把 settings.theme 映射成
 * body class，并通过 provide 把主题对象交给后代。
 *
 * 【1】themeState 为什么用 observable
 * provide/inject 本身不建立响应式；注入普通对象后，子组件读到的
 * 是快照。Vue.observable({ theme }) 让对象成为响应式，子组件读
 * themeState.theme 时会收集依赖。Vue 3 用 reactive 达到同样效果。
 *
 * 【2】watch theme 的职责
 * settings.theme 变化 -> applyTheme -> document.body.classList。
 * 只在这里操作 body，避免多个组件抢着改。watch 的 immediate 保证
 * 首次加载也应用主题。
 *
 * 【3】themeClass
 * 绑定到根节点，便于组件内用 .theme-dark 局部选择器；body class
 * 则让 teleport 到 body 的 toast 也能继承变量。两处都需要。
 *
 * 【4】router-view 的 key
 * 默认不加 key，同组件不同参数会复用实例；详情页靠 watch $route
 * 处理。若希望每次切换都重建，用 :key="$route.fullPath"，
 * 代价是状态丢失、性能下降。
 *
 * 【5】ToastHost 放在 shell 外
 * toast 是全局浮层，不应被内容区的 overflow 裁剪；放在 AppShell
 * 同级、fixed 定位。
 *
 * 【6】常见错误：在 App 里请求业务数据
 * App 永远挂载，请求会跟着每次刷新执行；业务数据放页面。
 *
 * 【7】测试建议
 * 1）切换主题，body class 变化；
 * 2）刷新后主题保持；
 * 3）子组件 inject 能读到 themeState；
 * 4）toast 不被内容区裁剪。

 */

// @card VUE2-7.4 inject 的默认值、命名冲突与调试
// Vue 2 对应写法：`inject` 的完整写法是 `{ 本地名: { from: '提供名', default: 值或工厂函数 } }`，简写为数组时本地名与提供名相同。
</script>
