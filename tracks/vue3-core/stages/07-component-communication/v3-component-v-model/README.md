# v-model 在组件上展开成什么

对应线上知识卡：[VUE3-7.3.1 v-model 在组件上展开成什么](https://cordis.234.wiki/cards/26937ced-cde2-4ba9-83f4-0e38e9eb2f05)

## 目标

通过手写 modelValue prop 与 update:modelValue 事件实现组件级 v-model，并和手写展开式对照。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-component-v-model
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `BaseInput.vue` 中声明 `modelValue`（String，默认 `''`）和 `update:modelValue` 事件。
2. 把内部 input 改成受控输入：`:value="props.modelValue"`，监听 `@input` 并 emit `update:modelValue` 的新值。
3. 观察父组件中 `<BaseInput v-model="name" />` 与手写展开式是否同步回显。

## 自检

- 在第一个输入框输入时，`name` 回显同步变化。
- 在第二个输入框输入时，`manual` 回显同步变化。
- 两个输入框互不干扰，都能正常输入。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 模板上的 `<BaseInput v-model="name" />` 展开成什么 prop 和什么事件？
- [U2] 为什么子组件内部 input 要写成 `:value` 加 `@input` 手动 emit，而不是直接 `v-model`？

## 你可以先看

- `src/components/BaseInput.vue` 的 `TODO`。
- `src/App.vue` 中 v-model 与手写展开式的对照。
