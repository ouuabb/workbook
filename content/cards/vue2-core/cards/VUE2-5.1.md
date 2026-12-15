---
id: VUE2-5.1
title: 生命周期总览
series: 5
project_refs:
  - starters/vue2-project/src/App.vue
  - starters/vue2-project/src/main.js
coverage_level: exercised
verification: 练习版 src/App.vue:56 的 @todo；在控制台按创建→挂载→更新→销毁观察顺序
---

# VUE2-5.1 生命周期总览

## 概念

- Vue 2 实例生命周期：`beforeCreate` → `created` → `beforeMount` → `mounted` → `beforeUpdate` → `updated` → `beforeDestroy` → `destroyed`。
- `beforeCreate` 时 data/props/methods 尚未初始化；`created` 时数据可用但 DOM 未挂载。
- `beforeMount`/`mounted` 围绕首次渲染；`beforeUpdate`/`updated` 围绕重新渲染。
- 被 `keep-alive` 缓存的组件多一对 `activated` / `deactivated`，见 VUE2-8.4。

## 最小示例

```js
export default {
  name: 'LifecycleProbe',
  data() {
    return { count: 0 }
  },
  beforeCreate() {
    // this.count 还不存在
  },
  created() {
    // 可以访问 data/methods，适合发初始请求
    this.$emit('ready', this.count)
  },
  beforeMount() {
    // 模板已编译，DOM 尚未替换
  },
  mounted() {
    // 可以访问 $el/$refs，适合操作 DOM、初始化第三方库
  },
  beforeUpdate() {
    // 数据已变，DOM 还是旧的
  },
  updated() {
    // DOM 已更新，不要再改数据（会再次触发更新）
  },
  beforeDestroy() {
    // 清理定时器、监听器、订阅
  },
  destroyed() {
    // 实例已销毁，子组件也已销毁
  }
}
```

## 边界与常见错误

- 在 `created` 里访问 `$refs`/`$el` 是无效的；需要 DOM 用 `mounted`。
- 在 `updated` 里修改被渲染依赖的数据会形成无限更新循环。
- `beforeDestroy` 仍能访问 `this` 和 DOM；`destroyed` 时组件已拆解，适合做最后日志但不要再操作 DOM。
- Vue 2 没有 `beforeUnmount`/`unmounted`；迁移 Vue 3 代码时要改回 `beforeDestroy`/`destroyed`。

## 项目落点

- `starters/vue2-project-exercises/src/App.vue:56` 的 5.1.1 练习：在 `created` 读取持久化设置，在 `beforeDestroy` 取消订阅。
- `starters/vue2-project/src/main.js` 创建根实例；生命周期从根组件开始向下传播。

## 补充：生命周期钩子表与实例 API 边界（VUE2-15.12、VUE2-15.14 并入）

| 钩子 | 触发时机 | 常见用途/边界 |
| --- | --- | --- |
| `beforeCreate` | 实例初始化后、注入/响应式/data 未建立前 | 此时 `this.$data`、methods、computed 都不可用；可用于全局 mixin 插件初始化 |
| `created` | data/methods/computed/watch 已建立，未挂载 DOM | 发起初始请求、初始化非 DOM 状态；`$refs` 为空 |
| `beforeMount` | 挂载前，render 尚未首次执行 | 很少使用；`render` 在这里首次调用 |
| `mounted` | DOM 已插入文档，`$refs` 可用 | 访问 DOM、第三方库初始化、启动定时器；子组件 mounted 早于父组件 |
| `beforeUpdate` | 数据变化、虚拟 DOM 重新渲染前 | 此时 DOM 还是旧值；不要在这里改数据（会触发再次更新） |
| `updated` | 虚拟 DOM 重新渲染并 patch 后 | DOM 已更新；不要在 updated 中改状态，避免死循环 |
| `activated` / `deactivated` | `<keep-alive>` 缓存的组件激活/停用 | 激活时刷新数据、恢复定时器；停用时清理 |
| `beforeDestroy` | 销毁前，实例仍完全可用 | 清理定时器、事件监听、EventBus 监听、请求、`$watch` 的 unwatch |
| `destroyed` | 销毁后，子组件也已销毁 | 只能做收尾；`this.$el` 仍在 DOM 中（$destroy 不负责移除 DOM） |
| `errorCaptured` | 捕获后代组件错误（2.5+） | 返回 `false` 阻止继续向上传播；见 VUE2-5.4 |

- 父子顺序：父 `beforeCreate` → 父 `created` → 父 `beforeMount` → 子 `beforeCreate` → 子 `created` → 子 `beforeMount` → 子 `mounted` → 父 `mounted`。更新时父 `beforeUpdate` → 子 `beforeUpdate` → 子 `updated` → 父 `updated`。销毁时父 `beforeDestroy` → 子 `beforeDestroy` → 子 `destroyed` → 父 `destroyed`（详见 VUE2-5.6）。
- `v-if` 切换为假会销毁组件并触发 `beforeDestroy`/`destroyed`，切回时重新走创建到挂载；`v-show` 只切 CSS，不触发销毁；`<keep-alive>` 用 `activated`/`deactivated` 代替销毁重建。
- `$forceUpdate()`：强制当前实例重新渲染（重新执行 render 并 patch），不会重新执行 `created`/`mounted`，也不会递归强制子组件重新渲染；已挂载时仍会走 `beforeUpdate`/`updated`。它是对非响应式内容（如手动修改对象/插槽）的应急手段，不等于数据变更，优先修复响应式数据。
- `$destroy()`：完全销毁实例，清理与其他实例的连接、解绑指令与事件监听，触发 `beforeDestroy`/`destroyed` 并调用 `$off()` 清空自身事件监听；不会自动移除 `$el`，也不会停止该实例上已注册但未清理的定时器/全局监听（仍需在 beforeDestroy 手动清理；Vue 2 中 `$destroy` 会 teardown watcher、清理子组件）。一般不需要手动调用，交给 `v-if`/路由即可。
- 实例属性/方法总表：`$data`（响应式 data，直接修改响应式对象属性可用）、`$props`（当前 props，不要整体替换）、`$el`（根 DOM 元素）、`$options`（实例化选项，含自定义选项/组件注册，不是响应式）、`$refs`（ref 注册的元素/组件，非响应式、渲染后才可用）、`$parent`/`$root`/`$children`（实例引用，`$children` 顺序不保证，不建议依赖）、`$slots`/`$scopedSlots`（插槽 VNode/函数，非响应式，见 VUE2-8.3）、`$attrs`/`$listeners`（透传属性/监听，Vue 2 特有）、`$watch`/`$set`/`$delete`、`$on`/`$once`/`$off`/`$emit`、`$mount`/`$forceUpdate`/`$destroy`/`$nextTick`。不要依赖 `$children`、`$parent` 做业务通信；`$refs` 不作为响应式数据源；`$el`/`$options`/`$slots` 非响应式，不能期待模板自动追踪。

官方链接：[Vue 2 指南：生命周期钩子](https://v2.cn.vuejs.org/v2/guide/instance.html#%E5%AE%9E%E4%BE%8B%E7%94%9F%E5%91%BD%E5%91%A8%E6%9C%9F%E9%92%A9%E5%AD%90)、[Vue 2 API：选项/生命周期钩子](https://v2.cn.vuejs.org/v2/api/#%E9%80%89%E9%A1%B9-%E7%94%9F%E5%91%BD%E5%91%A8%E6%9C%9F%E9%92%A9%E5%AD%90)。

## 自测

1. `created` 与 `mounted` 分别能访问什么？
2. 为什么不能在 `updated` 里改数据？
3. Vue 2 的销毁钩子叫什么？Vue 3 呢？
