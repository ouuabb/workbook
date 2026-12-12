## 概念

`shallowRef(v)` 只追踪 `.value` 被整体替换这件事，`.value` 里的对象不会被代理。深层改动默认不触发更新，需要时用 `triggerRef(r)` 手动通知。

`shallowReactive(obj)` 只代理第一层属性：改 `obj.a` 有效，改 `obj.a.b` 无效。

两者的用途一致：数据大、只关心整体替换，或者内部是第三方实例时，跳过深层代理以省开销。

## 最小示例

```vue
<script setup>
import { shallowRef, triggerRef } from 'vue'

const result = shallowRef(null)

function load() {
  result.value = { status: 200, body: { ok: true } } // 整体替换，触发更新
}

function mutateInPlace() {
  result.value.body.ok = false // 深层改，不触发
  triggerRef(result) // 手动补救
}
</script>

<template>
  <p>{{ result ? result.status : '未发送' }} · {{ result?.body.ok }}</p>
  <button @click="load">发送</button>
  <button @click="mutateInPlace">改 body</button>
</template>
```

## 边界与常见错误

- 期望深层改动自动刷新：`result.value.body.ok = false` 之后页面不动，第一反应常误判为「请求没回来」，实际是没被代理。
- 漏写 triggerRef：手动补救忘了调用，或者调用的是 `triggerRef(ref)` 另一个变量，同样无声失效。
- shallowReactive 只吊第一层：`const s = shallowReactive({ a: { n: 0 } }); s.a.n++` 不更新，必须 `s.a = { n: 1 }` 换掉整个子对象。
- 与 ref 套娃：`shallowRef(ref(0))` 的 `.value` 是个 ref，读数值要 `.value.value`，模板里还会多解一层。
- 忘记配合 markRaw：把图表实例、编辑器实例塞进 reactive，代理会破坏实例方法里的私有字段，应在传参前 `markRaw(instance)`。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/composables/useRequestRunner.js`：`const result = shallowRef(null)`（:108），请求结束后整体替换结果，不需要追踪响应内部字段，省掉一层代理；模板读 `result.value.status`。
- vue3 练习版 `starters/vue3-project-exercises/src/composables/useRequestRunner.js`：阶段 5（发送与响应）的 `@todo` 要求用 shallowRef 存响应，验收是改 body 里嵌套字段不引起重渲染，只有状态码切换时才刷新。
- vue2 对照 `starters/vue2-project/src/utils/storage.js`：Vue 2 用 `Object.freeze` 返回只读配置，冻结对象的属性不会被 `Object.defineProperty` 包装，天然不参与响应式；Vue 3 里对应的手段就是 markRaw 与 shallowRef。

## 自测

1. shallowRef 与 ref 的唯一区别是什么？
2. shallowReactive 改深层属性为什么页面不动？
3. 什么场景该优先用 shallowRef？

<details>
<summary>参考答案</summary>

1. 追踪范围：ref 会深层代理对象，shallowRef 只追踪 `.value` 的替换。
2. 只有第一层属性被代理，嵌套对象仍是原始值，读写不经过 Proxy，依赖收集无从发生。
3. 只关心整体替换、不需要深层追踪的大对象：请求响应、图表数据、第三方实例，既省代理开销又避免代理破坏实例。

</details>