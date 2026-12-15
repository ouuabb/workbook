---
id: VUE2-9.2
title: mixin 的合并规则
series: 9
project_refs:
  - starters/vue2-project/src/mixins/toastMixin.js
  - starters/vue2-project/src/mixins/requestRunner.js
coverage_level: referenced
verification: 对照 Vue 2「混入-选项合并」；在 toastMixin 与组件中各写一个 mounted 观察顺序
---

# VUE2-9.2 mixin 的合并规则

## 概念

- data：递归合并，组件数据优先；同名键以组件为准。
- 生命周期钩子：合并成数组，mixin 的先执行，组件的后执行。
- methods/computed/components/directives：对象合并，组件同名覆盖 mixin。
- watch：合并成数组，mixin 与组件的 watcher 都会执行；同名字符串 watch 会变成数组。
- props 默认值也按组件优先合并；`mixins` 可以嵌套，顺序仍然是「越靠后越优先」。

## 最小示例

```js
// mixin
export default {
  data() {
    return { loading: false, source: 'mixin' }
  },
  created() {
    console.log('mixin created')
  },
  methods: {
    reset() {
      this.loading = false
    }
  },
  watch: {
    loading(value) {
      console.log('mixin watch', value)
    }
  }
}
```

```js
// 组件
import loadingMixin from '@/mixins/loadingMixin'

export default {
  mixins: [loadingMixin],
  data() {
    return { loading: false, source: 'component' }
  },
  created() {
    console.log('component created')
  },
  methods: {
    reset() {
      this.loading = false
      this.$emit('reset')
    }
  },
  watch: {
    loading(value) {
      console.log('component watch', value)
    }
  }
}
// 执行顺序：mixin created → component created
// source 最终是 'component'；loading 变化时两个 watch 都执行
```

## 边界与常见错误

- 生命周期「都执行」只适用于钩子函数；普通同名方法不会两个都执行，组件覆盖 mixin。
- 同名 data 键被组件覆盖后，mixin 里对该键的初始化逻辑可能失效，排查时要看最终合并结果。
- watch 同名合并为数组后，两个回调都会跑；如果都改同一状态，容易重复提交。
- 全局 mixin 的合并规则相同，但影响面是全部组件，冲突更难定位。

## 项目落点

- `starters/vue2-project/src/mixins/toastMixin.js` 与宿主组件都声明 `beforeDestroy`，两个都会执行。
- `starters/vue2-project/src/mixins/requestRunner.js` 的 `data` 与组件 `data` 合并，组件可覆盖 `loading` 初始值。

## 自测

1. 同名 data、同名方法、同名生命周期分别如何合并？
2. 为什么 mixin 与组件的 watch 会都执行？
3. 多个 mixin 的优先级顺序是什么？

## 官方文档

- [Vue 2 指南：混入](https://v2.cn.vuejs.org/v2/guide/mixins.html)
