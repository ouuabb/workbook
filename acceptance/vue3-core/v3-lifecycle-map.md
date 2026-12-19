# 验收单：v3-lifecycle-map

- 练习：`vue3-core/stages/05-lifecycle/43-v3-lifecycle-map`
- 知识卡：VUE3-5.1.5 组合式生命周期与选项式的对应
- 验收版本：1

## 必过项

- [B1] 点击“挂载对照组件”后，日志中先出现组合式的 setup 记录，随后组合式与选项式各出现一条 mounted 对应记录。
- [B2] 点击“卸载对照组件”后，组合式与选项式各出现一条 beforeUnmount 对应记录。
- [C1] 只在 `src/CompositionPanel.vue` 的 `setup` 中补全初始化记录和 `onMounted`、`onBeforeUnmount` 钩子；不在组合式面板中使用 `this`，不手工注册 `beforeCreate`/`created`，不改 `src/LegacyPanel.vue` 与 `src/App.vue`。

## 理解题

- [U1] 为什么组合式写法里的 `setup` 对应选项式的 `created`，而不需要单独写 `beforeCreate`/`created` 钩子？
  - 关键点：`setup` 在组件实例创建和 props 初始化阶段同步执行；组合式 API 没有与 `beforeCreate`/`created` 同名的钩子，初始化逻辑直接写在 `setup` 中。
- [U2] `onBeforeUnmount` 对应选项式生命周期里的哪个钩子？
  - 关键点：对应 `beforeUnmount`；组合式的 `onUnmounted` 才对应 `unmounted`。

## 不检查

- 页面布局、配色、字体和日志条目样式。
- 除明确要求的 setup、mounted、beforeUnmount 对应记录之外的其他日志文案格式。
