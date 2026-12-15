<template>
  <div id="app-root" class="app-root" :class="themeClass" :data-density="density">
  <!--
    @card VUE2-10.1 单文件组件三块：template 描述视图、script 描述逻辑、style 描述样式（本项目样式统一放在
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

  // TODO [阶段 9 · 生命周期与清理] @todo VUE2-5.1
  // 目标：用选项式生命周期钩子完成根组件初始化，并理解各钩子的执行时机与可见状态
  // 输入：应用启动；根实例依次经过 beforeCreate → created → beforeMount → mounted
  // 输出：created 里写入 this.sessionStartedAt（非响应式，只写一次）；不在 created 里发首屏请求
  // 验收：仪表盘“会话信息”显示启动时间；在 created 打断点能看到 data/computed 已就绪、$el 仍为 undefined；mounted 里才有 $el
  // 提示：created 时 DOM 未生成，需要 DOM 用 mounted 或 $nextTick；beforeCreate 里 data 还不可用
  // 占位：created 为空，启动时间不会记录（仪表盘显示“启动时间”为空）。
  created() {},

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
</script>

<!--
  只读卡补充（文件级示例，均在 Vue 2 选项式写法下成立）：
  @card VUE2-1.1 模板插值：Vue 2 用 {{ }} 输出 data/computed 的文本，插值结果会转义；本文件页头标题即来自 computed。
  @card VUE2-1.2 v-bind 与 v-on：Vue 2 的 :prop 绑定属性、@event 监听事件，修饰符 .prevent/.stop 写在指令上。
  @card VUE2-1.3 class 与 style 绑定：Vue 2 支持对象/数组语法，本文件 :class="themeClass" 与 :data-density 都是绑定。
  @card VUE2-1.4 条件与列表：v-if/v-else/v-for 配合 :key；Vue 2 的 v-for 必须显式写 key 才能稳定复用节点。
  @card VUE2-1.5 表单 v-model：Vue 2 默认展开为 :value + @input，checkbox/select 由 Vue 2 编译器按控件类型处理。
  @card VUE2-8.4 动态组件与 keep-alive：Vue 2 用 <component :is>，keep-alive 缓存实例并触发 activated/deactivated。
  @card VUE2-8.5 过渡：Vue 2 用 <transition name> 包裹单元素，自动添加 enter/leave 类名；多个元素要用 transition-group。
  @card VUE2-13.2 嵌套路由：Vue 2 的 router-view 可嵌套，子路由在父组件模板的第二个 router-view 中渲染。
-->
