---
id: VUE2-3.7
title: watch 的监听源：路径、函数与数组
series: 3
project_refs:
  - starters/vue2-project/src/views/EnvironmentsView.vue
  - starters/vue2-project/src/store/modules/environments.js
coverage_level: exercised
verification: 练习版 EnvironmentsView.vue:279 的 @todo；修改环境变量后观察保存提示
---

# VUE2-3.7 watch 的监听源：路径、函数与数组

## 概念

- 字符串路径：`'form.timeout'` 监听嵌套属性，等价于读取 `this.form.timeout`。
- 函数源：`() => this.form.name` 可监听任意表达式，包括 `this.$route.params.id`。
- 数组源：`[a, b]` 任一变化都会触发同一个 handler，但 `newValue`/`oldValue` 分别是数组。
- 对象源：`{ handler, deep, immediate }` 仍是单个 watcher 的配置，不是「监听多个源」的写法。

## 最小示例

```js
export default {
  name: 'EnvironmentEditor',
  data() {
    return {
      form: {
        name: '',
        baseUrl: '',
        variables: [{ key: 'token', value: '' }]
      }
    }
  },
  watch: {
    // 嵌套路径
    'form.baseUrl'(next, previous) {
      this.$emit('base-url-change', { next, previous })
    },
    // 函数源：监听路由参数
    '$route.params.environmentId': {
      handler(id) {
        if (id) this.load(id)
      },
      immediate: true
    },
    // 数组源：任一变化都标脏
    'form.name': 'markDirty',
    'form.baseUrl': 'markDirty'
  },
  methods: {
    markDirty() {
      this.dirty = true
    },
    load(id) {
      this.$emit('load', id)
    }
  }
}
```

## 边界与常见错误

- 字符串路径必须真实存在；监听 `'form.missing'` 会在初始化时告警或拿不到依赖。
- 路径写法对 `$route` 这类带 `$` 的对象有效，但更推荐函数源，重构时更安全。
- 数组源的 `newValue`/`oldValue` 是数组本身，不是被监听值；需要具体值请在 handler 里重新读取。
- 同一个 key 不能同时写两次（对象字面量会覆盖），多源监听应写成数组源或分开的 key。

## 项目落点

- `starters/vue2-project-exercises/src/views/EnvironmentsView.vue:279` 的 4.1.2 练习：用函数源监听 `$route.params.environmentId`，切换环境时重新载入。
- `starters/vue2-project/src/store/modules/environments.js` 的 getter 提供当前环境，组件用 computed + watch 消费。

## 自测

1. `'form.timeout'` 与 `() => this.form.timeout` 有何区别？
2. 数组源的 handler 收到的新旧值分别是什么？
3. 监听 `$route.params.id` 应该怎么写更稳？
