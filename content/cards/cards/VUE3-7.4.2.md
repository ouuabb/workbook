## 概念

`provide` 本身不会把普通值变成响应式。直接提供 `{ name: 'Lab' }`，后代拿到的是当时那个对象，提供方后续替换或修改都不会通知注入方。

要让注入值跟着变化，提供方应提供 `reactive` 对象、`ref` 或 `computed`。后代读取对象字段或 ref 的 `.value` 时才会收集依赖，模板里则可以直接写 ref 名，顶层会自动解包。

推荐再包一层 `readonly`，让后代只能读不能改。这样状态的写入口仍然只有提供方，跨层级共享不会退化成谁都能改的全局变量。这也是 provide/inject 与状态库的分界线。

## 最小示例

```vue
<script setup>
import { provide, reactive, readonly } from 'vue'

const appMeta = reactive({
  name: 'Vue 3 API 调试台',
  version: '1.0.0',
})
function bump() {
  appMeta.version = '1.1.0'
}
provide('appMeta', readonly(appMeta))
</script>

<template>
  <button type='button' @click='bump'>升级</button>
</template>
```

后代 `const meta = inject('appMeta')`，模板里 `meta.version` 会随按钮点击更新。

## 边界与常见错误

- provide 普通对象字面量，后代永远看到初始值，改字段也不触发渲染。
- provide 一个 `ref`，后代在脚本里忘了 `.value`，比较和拼接都出错。
- 后代解构 `const { version } = inject('appMeta')`，拿到的是快照，后续更新丢失。
- 提供方重新赋值整个 `reactive` 变量，注入方仍持有旧对象；应该改对象内部字段。
- 忘记 `readonly`，后代直接改注入对象，提供方和其他消费者都会被影响。
- 用 `computed` 提供派生值时，忘了它本身也是 ref，模板和脚本的读取方式不同。

## 项目落点

- vue3 参考版 `vue3-project/src/App.vue`：`const appMeta = reactive({ name, version, tagline })`，再 `provide('appMeta', appMeta)`，元信息变化能传到外壳。
- vue3 参考版 `vue3-project/src/components/AppShell.vue`：`inject` 后在模板里直接读 `appMeta.version`，没有解构，响应式链保持完整。
- vue3 练习版 `vue3-project-exercises/src/App.vue`：阶段 8 的对应练习，`@todo VUE3-7.4.2` 标出 reactive 提供与只读边界。
- vue2 对照 `vue2-project/src/App.vue`：`provide()` 返回 `themeState: this.$store.state.settings`，提供的是响应式对象本身；若写成 `{ theme: this.theme }` 就是值拷贝，主题变化不会更新。

## 自测

1. provide 一个普通对象，后代能看到后续修改吗？
2. 为什么建议给注入的 reactive 对象包 `readonly`？

<details>
<summary>参考答案</summary>

1. 不能。普通对象没有响应式依赖，后代只在首次注入时拿到引用。
2. 把写权限留在提供方，避免后代随意修改共享状态。

</details>
