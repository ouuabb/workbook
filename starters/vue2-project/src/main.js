/*
 * 本文件教什么：
 *   应用入口：注册全局过滤器、创建根实例、挂载 #app；同时解释“组合式入口”在 Vue 2 中的对应物。
 * API / 语法最小用法：
 *   new Vue({ router, store, render: (h) => h(App) }).$mount('#app')
 * 在数据流里起什么作用：
 *   执行顺序：import Vue → import App → new Vue → $mount → App.vue 的 provide/created → 路由渲染首个页面。
 *   本文件不持有业务状态，只做组装。
 * 常见错误：
 *   1. 用 `new Vue({ el: '#app' })` 同时写 render：可以运行，但 el 与 $mount 二选一更清晰；
 *   2. 忘记 import '@/filters/format'：模板里 `{{ x | formatTime }}` 报 “Failed to resolve filter”；
 *   3. 把 router 写成 VueRouter 实例之外的普通对象：this.$route 全为 undefined。
 * 相关文件：
 *   index.html（挂载点）、src/App.vue（根组件）、src/router/index.js、src/store/index.js、src/filters/format.js。
 * 阅读顺序：
 *   index.html → 本文件 → src/App.vue → src/router/index.js。
 */

import Vue from 'vue'

// 全局样式：CSS 变量定义在 :root，主题切换由 App.vue 根节点的 class 触发。
// 样式必须在创建根实例前引入，否则首屏会有一瞬间的无样式内容。
import '@/styles.css'

// 副作用导入：过滤器模块内部执行 Vue.filter(...)，必须在使用模板之前执行。
// 放在 App 之前，保证第一个页面渲染时过滤器已经注册好。
import '@/filters/format'

import App from '@/App.vue'
import router from '@/router'
import store from '@/store'

// 生产环境提示：Vue 2.7 默认会在开发模式打印“development build”提示，构建时自动关闭。
Vue.config.productionTip = false

// @card VUE2-10.1 Vue 2 对应写法是“组件选项对象”：Vue 3 的 setup() 是组合式 API 的唯一入口，
// 所有 ref/computed/watch 都在里面声明；Vue 2 没有 setup，逻辑分散在
// data / computed / methods / watch / 生命周期钩子等选项里，本文件的 new Vue({...}) 就是根组件的选项对象。
// 同一个“根组件”概念，只是组织方式从“一个函数”换成了“一组选项”。
const app = new Vue({
  router,
  store,

  // @card VUE2-5.1 Vue 2 对应写法是 beforeCreate/created：Vue 3 的 setup 在 beforeCreate 之前、
  // 组件实例创建过程中同步执行一次；Vue 2 里最接近的时机是 beforeCreate（data 尚未初始化）
  // 与 created（data/computed/methods 已就绪，DOM 未挂载）。因此“初始化数据”放 data()，
  // “依赖 DOM 的初始化”放 mounted，而不是在构造阶段。
  //
  // @card VUE2-5.1 Vue 2 对应写法是“this 指向组件实例”：Vue 3 的 setup 中 this 是 undefined，
  // 因为 setup 执行时实例尚未代理完成，直接访问 this.xxx 会报错；Vue 2 的所有选项方法都通过 this
  // 访问实例，本文件的根实例也一样，this.$store / this.$router 在 created 之后都可用。
  render: (h) => h(App)
})

// @card VUE2-2.1 Vue 2 对应写法是“把属性挂在 this 上”：Vue 3 的 setup 必须 return 一个对象，
// 模板才能访问其中的变量/函数；Vue 2 没有 return 约定，data() 的返回值、computed、methods
// 会自动挂到实例并暴露给模板。换句话说，Vue 2 的“暴露”是声明即暴露，Vue 3 是显式 return。
app.$mount('#app')

/*

 * ── 阅读复盘：入口 ─────────────────────────────────────────
 * main.js 只做“装配”：注册插件、过滤器、根组件，最后挂载。
 * 业务逻辑不应出现在这里。
 *
 * 【1】执行顺序
 * import Vue -> import store/router -> Vue.use(Vuex) -> 注册 filters
 * -> new Vue({ store, router, render }) -> $mount('#app')。
 * Vue.use 必须在创建 store 前；router 必须在根实例前注入。
 *
 * 【2】Vue.config.productionTip = false
 * 关闭生产提示；不影响功能，只是减少控制台噪音。
 *
 * 【3】filters 注册
 * 在这里统一 Vue.filter(name, fn)，模板才能用 | formatTime。
 * 也可以局部 filters，但全局注册一次更省事；代价是命名冲突，
 * 所以过滤器名要带语义前缀。
 *
 * 【4】为什么不用 el: '#app'
 * render 函数 + $mount 更明确，也兼容 runtime-only 构建；
 * el 写法会依赖模板编译器。
 *
 * 【5】常见错误：在 main.js 里请求数据
 * 根实例创建前没有组件上下文，且所有页面都会等这个请求；
 * 数据初始化放页面/路由守卫。
 *
 * 【6】测试建议
 * 1）应用能挂载；
 * 2）全局 filter 可用；
 * 3）store/router 注入成功；
 * 4）控制台无 productionTip 警告。


 */

// @card VUE2-9.4 插件与 Vue.use
// Vue 2 对应写法：插件是一个对象/函数，暴露 `install(Vue, options)`；用 `Vue.use(plugin, options)` 安装。
