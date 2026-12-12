## 概念

watch 的回调签名是 `(newValue, oldValue, onCleanup)`，这里先讲前两个：新值与旧值。旧值是「上一次回调时源的值」，不是「变化前一瞬间的深拷贝」，这一点决定了它能不能用。

单源（ref 或 getter 返回原始值）时，old 是可靠的：数字、字符串、布尔值一变就是新值。源是对象时，old 与 new 常常是同一个引用——reactive 源隐式深层监听，字段被原地修改，old/new 都指向那个 Proxy，比较它们永远相等。想在对象变化时知道「改了什么」，得在回调里自己存一份浅拷贝快照。

空值规则容易踩：`immediate: true` 时首次回调的 old 是 `undefined`；数组源时两个参数都是数组，长度与源数组一致；`flush: 'post'` 不影响参数取值。

第三个参数 onCleanup 常被忽略：注册进去的函数会在「下一次回调前」和「watcher 停止时」执行，用来清掉上一轮的定时器、请求或订阅。

## 最小示例

```vue
<script setup>
import { ref, watch } from 'vue'

const page = ref(1)
const lastPage = ref(1)

watch(page, (next, prev) => {
  lastPage.value = prev ?? 1
  console.log(`第 ${prev} 页 → 第 ${next} 页`)
})
</script>

<template>
  <button @click="page -= 1">上一页</button>
  <span>当前第 {{ page }} 页，上一页是第 {{ lastPage }} 页</span>
  <button @click="page += 1">下一页</button>
</template>
```

## 边界与常见错误

- 指望对象源拿到细粒度 old：reactive 对象或 deep 监听时 `next === prev`，要比较就得自己存快照。
- 把 old 当响应式数据用：它只是回调参数，不参与依赖追踪，赋值给 ref 才会进界面。
- `immediate: true` 时没判空：首轮 old 是 `undefined`，`prev.length` 之类的读取会直接抛错。
- 在回调里改被监听的源：第二次触发时 old 已经被你改过，前后值对不上，排查时极易误判。
- 忘记第三个参数 onCleanup：防抖定时器、上一轮请求没人清理，快速连续修改时会互相覆盖。

## 项目落点

- 参考版 `starters/vue3-project/src/views/EnvironmentsView.vue`：`watch(() => environments.activeId, (nextId, prevId) => { … push(\`环境已切换：${nameOf(prevId)} → ${nameOf(nextId)}\`) })`，两个 id 分别拿去查名字，提示才说得清方向。
- 练习版 `starters/vue3-project-exercises/src/views/EnvironmentsView.vue`：阶段 7（环境变量）的切换提示练习落在该文件。
- Vue2 对照 `starters/vue2-project/src/views/SettingsGeneralView.vue`：`syncDraft(value)` 只用 newValue，注释写明 oldValue 可用于脏检查/撤销，但它是普通值、不是响应式数据。

## 自测

1. 什么情况下 old 和 new 是同一个对象？
2. `immediate: true` 的首次回调里 old 是什么？
3. watch 回调的第三个参数有什么用？

<details>
<summary>参考答案</summary>

1. 源是 reactive 对象或开启了 deep 的对象源，字段被原地修改时，old/new 都是同一个代理引用。
2. 是 `undefined`，所以首轮回调要先判空。
3. 是 onCleanup：注册清理函数，下一次回调前或 watcher 停止时执行，用来取消上一轮的定时器、请求、订阅。

</details>