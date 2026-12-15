---
id: VUE2-2.1
title: data 与响应式系统边界
series: 2
project_refs:
  - starters/vue2-project/src/store/modules/settings.js
  - starters/vue2-project/src/utils/storage.js
coverage_level: referenced
verification: 对照 Vue 2「深入响应式原理」；在控制台对 store.state 新增属性，观察视图是否更新
---

# VUE2-2.1 data 与响应式系统边界

## 概念

- Vue 2 在实例初始化时用 `Object.defineProperty` 递归把 `data` 的已有属性转成 getter/setter，依赖收集发生在**读取**时。
- 只有初始化时就存在的属性才是响应式的；后来 `obj.newKey = 1` 不会触发更新，要用 `this.$set(obj, 'newKey', 1)`。
- 数组的索引赋值与 `length` 修改不被拦截；用 `splice`、`push`、`pop`、`shift`、`unshift`、`sort`、`reverse` 或 `$set`。
- `Vue.set` / `Vue.delete` 是全局版本，组件内也可用 `this.$set` / `this.$delete`。

## 最小示例

```js
// 新增一个响应式字段
this.$set(this.form, 'timeout', 30000)

// 修改数组某一项
this.$set(this.requests, index, { ...this.requests[index], method: 'POST' })

// 删除对象键（Vue 2 专有）
this.$delete(this.form, 'legacyField')

// 整体替换数组，天然触发更新
this.requests = this.requests.filter(item => item.id !== id)
```

```js
export default {
  data() {
    return {
      form: { name: '', headers: [] }
    }
  },
  created() {
    // 不要这样新增：视图不会更新
    // this.form.timeout = 30000
  }
}
```

## 边界与常见错误

- `data` 必须返回新对象；多个组件共享同一个对象会互相污染。
- 直接给对象赋新键、给数组下标赋值、改 `arr.length` 都是 Vue 2 侦测不到的坑。
- `$set` 对已存在的属性只是普通赋值；它解决的是「新增键」与「数组下标」。
- 冻结对象（`Object.freeze`）上的属性不会变成响应式，见 VUE2-2.4。
- Vue 3 用 Proxy 没有这些限制；迁移到 Vue 2 时不能照搬 `reactive` 的直觉。

## 项目落点

- `starters/vue2-project/src/store/modules/settings.js` 的 state 在创建时就声明全部字段，避免运行期新增。
- `starters/vue2-project/src/utils/storage.js` 反序列化后返回普通对象，调用方用整体替换写回 state。

## 补充：Vue.set / Vue.delete / Vue.observable 签名与边界（VUE2-15.2 并入）

- `Vue.set(target, key/propertyName, value)`：向响应式对象添加属性或向数组设置索引项，返回设置的值。`target` 可以是普通对象、数组或响应式对象，**不能是 Vue 实例**，也不能是 Vue 实例的根 `$data`（直接赋值 `vm.newKey = x` 不会触发更新，应在 `data()` 中预先声明）。
- `Vue.delete(target, key)`（2.2+）：删除响应式对象的属性或数组索引，触发视图更新并返回 `undefined`；删除普通对象的属性则等同 `delete`。Vue 2 无法侦测 `delete obj.key` 和 `arr[index] = x`，必须用 `Vue.delete` / `Vue.set` 或 `splice`。
- 实例方法 `this.$set(target, key, value)`、`this.$delete(target, key)` 是 `Vue.set`/`Vue.delete` 的别名，组件内优先用 `$set`/`$delete`。
- 注意：`Vue.set(obj, 'a.b', 1)` 不会按路径设置，键名就是字面量 `'a.b'`；嵌套对象路径要先取到父对象，`Vue.set(this.obj, 'a', ...)` 中若 `a` 是对象，后续新增其属性仍需再次 `$set`。响应式数组的 `length` 不能通过 `Vue.set` 修改，用 `splice`。
- 新增属性只在调用 `Vue.set` 之后才变成响应式（有 getter/setter）；`Object.freeze` 的对象、非响应式 `Object.assign` 出来的副本不会深度转换。对象本身是否被 `data` 返回并递归观察，决定 `Vue.set` 是否有效。
- `Vue.observable(object)`（2.6+）返回一个响应式对象，Vue 2.7 中同样可用；用于在组件树外共享状态（如小型 store 模块），组件渲染读取其属性会自动收集依赖。它返回的就是传入对象本身（不是像 Vue 3 `reactive` 那样的代理），不要解构它，否则丢失响应式；Vue 3 项目改用 `reactive()`，Vue 2 项目不要混用。

官方链接：[Vue 2 深入响应式原理](https://v2.cn.vuejs.org/v2/guide/reactivity.html)、[Vue 2 API：Vue.set](https://v2.cn.vuejs.org/v2/api/#Vue-set)、[Vue 2 API：Vue.delete](https://v2.cn.vuejs.org/v2/api/#Vue-delete)、[Vue 2 API：Vue.observable](https://v2.cn.vuejs.org/v2/api/#Vue-observable)。

## 自测

1. 为什么 `this.form.timeout = 30000` 在 `created` 里可能不更新视图？
2. 数组的 `push` 能被侦测，`arr[0] = x` 为什么不能？
3. `this.$set` 与 `Vue.set` 的关系？
