---
id: VUE2-9.1
title: 混入 mixin 基础
series: 9
project_refs:
  - starters/vue2-project/src/mixins/toastMixin.js
  - starters/vue2-project/src/mixins/requestRunner.js
coverage_level: exercised
verification: 练习版 src/mixins/toastMixin.js:38 的 @todo；组件混入后可直接调用 notify
---

# VUE2-9.1 混入 mixin 基础

## 概念

- `mixins: [mixin]` 把 mixin 的 data、methods、computed、生命周期合并进组件。
- mixin 适合复用**逻辑**（计时、轮询、toast、请求），不要用它复用模板结构。
- 组件选项优先于 mixin（同名 methods/data 组件覆盖）；生命周期钩子会都执行，mixin 的先于组件的。
- 全局混入 `Vue.mixin()` 会影响每个组件，库作者才用；业务代码用局部混入。

## 最小示例

```js
// src/mixins/toastMixin.js
export default {
  data() {
    return { toastMessage: '', toastType: 'info' }
  },
  methods: {
    notify(message, type = 'info') {
      this.toastMessage = message
      this.toastType = type
      this.$emit('toast', { message, type })
    },
    clearToast() {
      this.toastMessage = ''
    }
  },
  beforeDestroy() {
    this.clearToast()
  }
}
```

```js
// 使用组件
import toastMixin from '@/mixins/toastMixin'

export default {
  name: 'SaveButton',
  mixins: [toastMixin],
  methods: {
    save() {
      this.notify('已保存', 'success')
    }
  }
}
```

## 边界与常见错误

- mixin 与组件同名方法：组件覆盖 mixin，且不会有警告；命名要加前缀避免冲突。
- mixin 的 data 与组件 data 同名时组件优先，但 mixin 的初始值仍会被合并逻辑处理，容易误判。
- mixin 里访问 `this.$store`/`this.$route` 要求宿主组件已安装对应插件；不要假设所有宿主都有。
- 多个 mixin 的顺序影响覆盖结果：后面的覆盖前面的，生命周期按数组顺序执行。

## 项目落点

- `starters/vue2-project-exercises/src/mixins/toastMixin.js:38` 的 9.1.1 练习：实现 `notify()` 并通过 `$emit('toast')` 通知宿主。
- `starters/vue2-project/src/mixins/requestRunner.js` 混入请求状态与发送方法，供多个视图复用。

## 自测

1. mixin 与组件同名方法，谁生效？
2. 生命周期钩子合并后执行顺序？
3. 为什么不推荐业务代码用 `Vue.mixin()`？

## 官方文档

- [Vue 2 指南：混入](https://v2.cn.vuejs.org/v2/guide/mixins.html)
