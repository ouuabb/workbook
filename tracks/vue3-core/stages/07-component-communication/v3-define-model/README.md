# defineModel 是什么

对应线上知识卡：[VUE3-7.3.6 defineModel 是什么](https://cordis.234.wiki/cards/325c0dfb-e079-4a57-a6c4-8e3e16bb13e2)

## 目标

用 `defineModel` 宏声明组件 `v-model`，分别完成默认 `v-model` 和命名 `v-model:title` 的双向绑定，替换手写的 props 与 emit 样板。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-define-model
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/components/BaseInput.vue` 中删除当前只读的 `defineProps`。
2. 用 `const model = defineModel({ type: String, default: '' })` 声明默认 `v-model`。
3. 用 `const title = defineModel('title', { type: String, default: '' })` 声明命名 `v-model`。
4. 两个输入框分别用 `v-model="model"` 和 `v-model="title"`；不要改 `src/App.vue` 的 `v-model`、`v-model:title` 与重置按钮。

## 自检

- 在“正文”输入框输入时，上方“正文：”回显同步变化。
- 在“标题”输入框输入时，上方“标题：”回显同步变化。
- 点击“重置示例”后，两处回显与两个输入框都变回空。
- `BaseInput.vue` 中只有两个 `defineModel` 调用，没有 `modelValue` / `title` 的 `defineProps` 或 `defineEmits`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `defineModel()` 默认对应子组件的哪一对 prop 与事件？
- [U2] 父组件写 `v-model:title="title"` 时，子组件怎样声明对应的 model？
- [U3] 为什么 `defineModel` 只在 `<script setup>` 顶层使用，并且不需要从 `vue` 导入？

## 你可以先看

- `src/components/BaseInput.vue` 的 `TODO`。
- `src/App.vue` 中默认 `v-model` 与命名 `v-model` 的写法。
