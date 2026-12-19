# 验收单：v3-reactive-object-only

- 练习：`vue3-core/stages/02-reactivity/14-v3-reactive-object-only`
- 知识卡：VUE3-2.2.2 reactive 只能接收对象
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `box.value：0`。
- [B2] 点击“加 1”后页面显示的 `box.value` 递增。
- [C1] 删除 `primitive = reactive(0)`，改用 `const box = reactive({ value: 0 })`，在 `increment` 中执行 `box.value += 1`，模板渲染改为 `box.value`，不引入额外依赖。

## 理解题

- [U1] 为什么 `reactive(0)` 返回的仍是普通数字，不会触发更新？
  - 关键点：`reactive` 只接受对象或集合类型；基本类型会原样返回，没有 Proxy 包装，不是响应式。
- [U2] 列举至少三种 `reactive` 可以接收的对象或集合类型。
  - 关键点：普通对象、数组、`Map`、`Set`、`WeakMap`、`WeakSet` 中的任意三种。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的 `ref` 改写、其他响应式 API 或额外依赖。
