# 验收单：v3-define-emits

- 练习：`vue3-core/stages/07-component-communication/56-v3-define-emits`
- 知识卡：VUE3-7.2.2 defineEmits 的写法
- 验收版本：1

## 必过项

- [B1] 在输入框填入合法 email 后点击“提交”，父组件状态变为“已提交”，提交的邮箱显示为输入值。
- [B2] 点击“提交非法 email”后，控制台出现 `submit` 的 validator 警告，事件仍被发出，父组件收到空字符串邮箱。
- [B3] 点击“取消”后，父组件状态变为“已取消”。
- [C1] 在 `src/components/FormPanel.vue` 中把 `defineEmits` 改成对象写法：`submit` 的校验函数检查 `payload.email` 为字符串且 `trim()` 后非空，`cancel` 为 `null`；保留现有提交、非法提交、取消三个函数发出的载荷，不改 `src/App.vue` 的监听。

## 理解题

- [U1] 为什么点击“提交非法 email”时控制台有 validator 警告，但父组件仍然收到了 `submit` 事件？
  - 关键点：emits 的 validator 只做开发期校验并给出警告；返回 false 不会阻止事件发出，也不会阻止父组件监听器执行。
- [U2] 带载荷的 `submit` 与无载荷的 `cancel` 在对象写法里分别怎么写？
  - 关键点：有载荷事件映射到接收载荷的校验函数（返回布尔）；无载荷事件写 `null`（或对应校验函数）。

## 不检查

- 页面布局、配色、字体、输入框和按钮样式。
- 练习没有要求的邮箱正则校验、警告文案或额外事件。
