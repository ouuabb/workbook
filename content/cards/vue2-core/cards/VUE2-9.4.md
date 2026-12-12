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

## 自测

1. `Vue.use` 对同一插件重复调用会怎样？
2. 插件一般可以注册哪些全局能力？
3. 为什么插件安装要在 `new Vue` 之前？
