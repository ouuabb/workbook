# 验收单：v3-component-v-model

- 练习：`vue3-core/stages/07-component-communication/58-v3-component-v-model`
- 知识卡：VUE3-7.3.1 v-model 在组件上展开成什么
- 验收版本：1

## 必过项

- [B1] 在第一个输入框输入内容时，“v-model 写法”的回显同步显示输入值。
- [B2] 在第二个输入框输入内容时，“手写展开式”的回显同步显示输入值。
- [B3] 两个输入框的内容互不覆盖，各自反映自己绑定的状态。
- [C1] 在 `src/components/BaseInput.vue` 中声明 `modelValue`（String，默认 `''`）与 `update:modelValue` 事件；内部 input 用 `:value="props.modelValue"` 并监听 `@input="onInput"`，`onInput` 中 `emit('update:modelValue', event.target.value)`；不改 `src/App.vue` 中的两种用法。

## 理解题

- [U1] 模板上的 `<BaseInput v-model="name" />` 展开成什么 prop 和什么事件？
  - 关键点：展开为 `:model-value="name"` 与 `@update:model-value="name = $event"`，即 `modelValue` prop 加 `update:modelValue` 事件。
- [U2] 为什么子组件内部 input 要写成 `:value` 加 `@input` 手动 emit，而不是直接 `v-model`？
  - 关键点：组件标签上的 v-model 约定靠 `modelValue` 与 `update:modelValue` 协作；内部原生 input 的 v-model 只更新子组件自身状态，父组件的值不会变化。

## 不检查

- 页面布局、配色、字体、输入框和按钮样式。
- 练习没有要求的输入修饰符、校验或额外字段。
