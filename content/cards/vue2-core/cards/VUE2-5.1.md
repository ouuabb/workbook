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

## 自测

1. `created` 与 `mounted` 分别能访问什么？
2. 为什么不能在 `updated` 里改数据？
3. Vue 2 的销毁钩子叫什么？Vue 3 呢？
