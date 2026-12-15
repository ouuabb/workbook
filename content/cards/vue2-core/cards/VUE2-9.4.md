---
id: VUE2-9.4
title: 插件与 Vue.use
series: 9
project_refs:
  - starters/vue2-project/src/main.js
  - starters/vue2-project/src/filters/format.js
coverage_level: referenced
verification: 阅读 main.js 的插件安装顺序；对照 Vue 2「插件」文档
---

# VUE2-9.4 插件与 Vue.use

## 概念

- 插件是一个对象/函数，暴露 `install(Vue, options)`；用 `Vue.use(plugin, options)` 安装。
- `Vue.use` 会自动去重：同一插件只安装一次；安装发生在 `new Vue` 之前。
- 插件可以注册全局组件、指令、过滤器、`Vue.prototype` 方法、全局 mixin。
- 常见插件：Vue Router、Vuex、UI 库、请求封装；业务模块不必做成插件。

## 最小示例

```js
// src/plugins/notify.js
export default {
  install(Vue, options = {}) {
    const prefix = options.prefix || '[app]'
    Vue.prototype.$notify = function notify(message, type = 'info') {
      // 这里可以调用事件总线或 UI 组件
      console.log(prefix, type, message)
    }
    Vue.directive('focus', {
      inserted(el) {
        el.focus()
      }
    })
  }
}
```

```js
// src/main.js
import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import notify from './plugins/notify'
import './filters/format'

Vue.use(notify, { prefix: '[vue2-console]' })
Vue.config.productionTip = false

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app')
```

## 边界与常见错误

- `Vue.use` 必须在 `new Vue` 之前调用；组件创建后再装插件，早期实例拿不到原型方法。
- 插件里不要直接改全局状态；通过 `Vue.prototype` 暴露只读工具或事件总线。
- 同一个插件传不同 options 再次 `Vue.use` 不会重新安装，options 以第一次为准。
- 服务端渲染时插件里访问 `window` 会报错，要判断环境或放到 `mounted`。

## 项目落点

- `starters/vue2-project/src/main.js` 依次安装 Vue Router、Vuex 与全局过滤器。
- `starters/vue2-project/src/filters/format.js` 在导入时执行 `Vue.filter`，属于「模块即插件」的轻量写法。

## 补充：Vue 全局 API 总览与调用时机（VUE2-15.2 并入）

| API | 签名与返回值 | 时机/边界 |
| --- | --- | --- |
| `Vue.component(id, [definition])` | 注册或获取全局组件；传 definition 返回构造器，只传 id 返回已注册构造器（未注册为 `undefined`） | 必须在根实例挂载前注册，否则模板编译时找不到组件；用 `Vue.extend` 创建的构造器也可注册 |
| `Vue.directive(id, [definition])` | 注册/获取全局指令；definition 可为对象（bind/inserted/update/componentUpdated/unbind）或函数（bind+update） | 局部 `directives` 优先；无 definition 时取回定义对象 |
| `Vue.filter(id, [definition])` | 注册/获取全局过滤器；definition 为函数 `value => value` | 只影响插值与 v-bind 表达式；未注册时 getter 返回 `undefined` |
| `Vue.mixin(mixin)` | 全局混入，影响**之后创建的所有实例**；返回 `undefined` | 谨慎使用，全局 mixin 会污染每个组件，插件中常见；钩子合并执行、data 组件优先 |
| `Vue.use(plugin)` | 安装插件；plugin 可为函数或带 `install` 方法的对象，参数为 `(Vue, ...options)`；同一插件只安装一次 | 必须在创建根实例前调用；返回 `Vue`（可链式） |
| `Vue.set(target, key, value)` | 返回设置后的值；响应式新增属性/数组索引 | `target` 不能是 Vue 实例或 `$data` 根；见 VUE2-2.1 |
| `Vue.delete(target, key)` | 删除响应式属性/索引，返回 `undefined`（2.2+） | 普通对象属性等同 `delete` |
| `Vue.observable(obj)` | 返回响应式对象（2.6+，2.7 也可用），即原对象（非 Proxy 包装） | 用于组件树外共享状态；Vue 3 改为 `reactive`，不要混用 |
| `Vue.nextTick([cb], [ctx])` | 回调形式返回 `undefined`，无回调时返回 Promise（2.1.0+）；`ctx` 指定回调 `this`，仅在提供 cb 时有效 | 回调在下次 DOM 更新周期后执行；不要用 `ctx` 依赖 Promise 形式；Vue 3 为 `nextTick` 从 vue 导入 |
| `Vue.version` | 字符串版本号，如 `"2.7.16"` | 只读，用于诊断/插件兼容判断 |
| `Vue.config` | 全局配置对象（`errorHandler`、`warnHandler`、`silent`、`productionTip`、`devtools` 等） | 在根实例创建前设置；`productionTip`/`devtools` 只在开发环境生效；Vue 3 改为 `app.config` |

- 定时器与 DOM 刷新：`Vue.nextTick` 的 Promise 形式在 Vue 2.7 中可用，`await Vue.nextTick()` 后 DOM 已更新；Vue 2 没有 `queueMicrotask` 式的 `nextTick` 导出，使用 `Vue.nextTick`/`this.$nextTick`。所有全局 API 都必须在正确的初始化时机调用：组件/指令/过滤器/插件应在 `new Vue` 之前注册，全局 mixin 必须在新实例创建前，配置项同理。
- `Vue.extend(options)` 创建可复用的组件构造器，`new Constructor({ propsData })` 可手动实例化并 `$mount(el)`；日常 SFC 组件不需要手动 `Vue.extend`，它是 `Vue.component` 接收对象时内部使用的机制。
- `Vue.prototype.$xxx` 可挂载全局属性/方法，但所有实例共享，不要用它塞组件私有状态；Vue 3 改为 `app.config.globalProperties`。`Vue.set`/`Vue.delete`/`Vue.observable` 在 Vue 3 已移除或改名，Vue 2 项目继续使用。

官方链接：[Vue 2 API：全局配置](https://v2.cn.vuejs.org/v2/api/#%E5%85%A8%E5%B1%80%E9%85%8D%E7%BD%AE)、[Vue 2 API：Vue.component](https://v2.cn.vuejs.org/v2/api/#Vue-component)、[Vue 2 API：Vue.use](https://v2.cn.vuejs.org/v2/api/#Vue-use)、[Vue 2 API：Vue.nextTick](https://v2.cn.vuejs.org/v2/api/#Vue-nextTick)。

## 自测

1. `Vue.use` 对同一插件重复调用会怎样？
2. 插件一般可以注册哪些全局能力？
3. 为什么插件安装要在 `new Vue` 之前？
