## 概念

依赖登记在「旧代理」这个对象上。渲染时读 `state.theme`，effect 挂在旧代理的 dep 集合里；这也是 Vue 三件套（代理、依赖、effect）中最容易被替换打断的一环。

`state = reactive({...})` 只是把变量指向一个新代理，新代理的 dep 是空的，而模板与函数里保存的仍然是旧代理，于是界面永远停在旧值。

所以 reactive 容器要遵守两条：用 `const` 声明，只改属性不做重赋值；确实需要整体替换时，改用 ref 包住整个对象。

## 最小示例

```vue
<script setup>
import { reactive } from 'vue'

const settings = reactive({ theme: 'dark', timeoutMs: 8000 })

function resetAll() {
  // 对：就地写回，代理不变
  Object.assign(settings, { theme: 'dark', timeoutMs: 8000 })
}
</script>

<template>
  <p>{{ settings.theme }} · {{ settings.timeoutMs }}ms</p>
  <button @click="resetAll">恢复默认</button>
</template>
```

## 边界与常见错误

- `let settings = reactive({...})` 之后重赋值：编译通过、页面冻结，`settings` 变量与模板读到的代理已经不是同一个对象。
- `const settings = reactive({...})` 之后重赋值：直接抛 `TypeError: Assignment to constant variable.`，错误在赋值那一行，但根因在响应式模型。
- 用展开复制：`const next = { ...settings }; settings = next` 既换掉了代理，又丢掉了原来所有依赖，正确写法是 `Object.assign(settings, next)`。
- 传进子组件后再替换：子组件的 props 里收到的是旧代理，父组件重赋值后子组件仍盯着旧对象，表现是「父级数据变了，子级不刷新」。
- 以为改嵌套属性也算替换：`settings.child = { ... }` 是合法的属性写入，会触发更新；但之前保存的 `const old = settings.child` 变成孤儿。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/stores/collections.js`：文件里专门留了注释（:66-69）说明「整体替换会断掉引用，统一就地修改」，因此后续更新全部走 `splice`、`push`、`Object.assign`，没有一处重新赋值。
- vue3 练习版 `starters/vue3-project-exercises/src/stores/collections.js`：阶段 3（集合 CRUD）的 `@todo` 要求实现 removeCollection，验收是删除后列表与选中项同步，且代码里不许出现 `collections = ...`。
- vue2 对照 `starters/vue2-project/src/views/CollectionsView.vue`：Vuex mutation 里 `state.collections = next` 能正常刷新，因为模板通过 `this.$store` 每次重新读取，拿到的始终是最新状态；Vue 3 局部变量重赋值与模板捕获的绑定不是一回事。

## 自测

1. 为什么改属性可以、重赋值不行？
2. 想整体换掉 reactive 容器该怎么做？
3. 为什么 `Object.assign(settings, next)` 是安全的？

<details>
<summary>参考答案</summary>

1. 改属性仍经过同一个代理的 setter，触发已登记的依赖；重赋值只换了变量指向，旧代理的依赖还在等一个再也不会到来的写入。
2. 用 ref 包对象，改 `ref.value`；或者继续在 reactive 上做 `Object.assign` 就地更新。
3. 它把每个字段写回原代理：代理对象不变、键名不变，所有在该键上收集的 effect 都会被派发。

</details>