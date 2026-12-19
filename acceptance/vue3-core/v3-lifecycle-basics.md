# 验收单：v3-lifecycle-basics

- 练习：`vue3-core/stages/05-lifecycle/39-v3-lifecycle-basics`
- 知识卡：VUE3-5.1.1 生命周期钩子是什么
- 验收版本：1

## 必过项

- [B1] 首屏阶段显示 `mounted`，日志中出现 `App mounted` 与 `Probe mounted` 记录。
- [B2] 点击“销毁子组件”后阶段仍为 `mounted`，日志出现 `Probe unmounted` 记录。
- [B3] 点击“显示子组件”后日志再次出现 `Probe mounted` 记录。
- [C1] 在 `src/App.vue` 的 `setup` 同步段注册 `onBeforeMount`（`phase` 改为 `beforeMount`）、`onMounted`（`phase` 改为 `mounted` 并追加 `App mounted`）、`onUnmounted`（追加 `App unmounted`）；在 `src/Probe.vue` 注册 `onMounted` / `onUnmounted`，向 `props.log` 追加 `Probe mounted` / `Probe unmounted`；不把钩子注册放在 `await` 之后，不改模板。

## 理解题

- [U1] 为什么生命周期钩子必须直接在 `setup` 同步执行段注册？
  - 关键点：钩子注册需要当前活跃的组件实例；`await` 之后同步上下文丢失，实例关联不再可靠，可能注册失败或产生警告。
- [U2] 销毁子组件后，为什么父组件的阶段仍为 `mounted`？
  - 关键点：被销毁的是子组件 `Probe`，只触发它的 `onUnmounted`；父组件 `App` 没有被卸载，仍处于挂载状态。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的其他生命周期钩子、路由或额外依赖。
