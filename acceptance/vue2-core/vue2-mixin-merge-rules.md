# 验收单：vue2-mixin-merge-rules

- 练习：`vue2-core/stages/09-mixins-filters-plugins/52-vue2-mixin-merge-rules`
- 知识卡：VUE2-9.2 mixin 的合并规则
- 验收版本：1

## 必过项

- [B1] 页面初始 `source` 显示 `component`，`loading` 显示 `false`；执行日志按顺序显示 `mixin created`、`component created`。
- [B2] 点击“切换 loading”后 `loading` 变为 `true`，日志按顺序追加 `mixin watch: true`、`component watch: true`（两个同名 watcher 都执行）。
- [B3] 点击“调用 reset”后 `loading` 变为 `false`，日志中出现 `component reset`，不出现 `mixin reset`；若点击前 `loading` 为 `true`，变为 `false` 还会各触发一次 `mixin watch: false` 与 `component watch: false`（两个同名 watcher 都执行）。
- [C1] 只在 `loadingMixin.js` 的 `created` 与 `App.vue` 的 `created`、`reset` TODO 处补全对应日志与重置逻辑；不改 `loadingMixin` 的 `reset` 方法、两边的 `watch.loading`，也不手动追加 `mixin reset`。

## 理解题

- [U1] 同名选项在 data、生命周期、methods、watch 四类中分别如何合并？
  - 关键点：`data` 同名键以组件自身数据优先（组件覆盖 mixin）；生命周期钩子合并为数组，mixin 钩子先执行、组件钩子后执行；`methods` 同名时组件方法覆盖 mixin 方法；`watch` 同名时合并为数组，两个 watcher 都执行，mixin 的先执行。
- [U2] 为什么调用 `reset` 只看到 `component reset`，而切换 `loading` 却能看到两条同名 watch 日志？
  - 关键点：`methods` 合并时组件同名方法覆盖 mixin 的 `reset`，所以 mixin 的 `reset` 不会自动执行；`watch` 合并为数组，同名 `loading` watcher 有两个，所以都会执行。

## 不检查

- 页面布局、配色、字体、按钮和日志列表样式。
- 日志条目的具体展示样式与时间戳（只检查合并规则与响应式 watcher 的结果）。
