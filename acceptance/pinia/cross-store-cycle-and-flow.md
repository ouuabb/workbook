# 验收单：cross-store-cycle-and-flow

- 练习：`pinia/stages/06-plugins-cross-store/15-cross-store-cycle-and-flow`
- 知识卡：PINIA-6.3 跨 store、循环依赖与项目状态流
- 验收版本：1

## 必过项

- [B1] 页面初始显示上限：3 条，当前：0 条。
- [B2] 点击“添加记录”后列表追加一条；`addEntry` 本身不自动裁剪（连续添加 5 条后显示 5 条）。
- [B3] 点击“上限设为 2”后上限显示 2，组件 `watch` 调用 `history.trim(2)`，列表自动裁剪为 2 条（保留前 2 条）。
- [B4] 点击“恢复默认上限 3”后上限显示回到 3。
- [C1] 只在 `src/stores/history.js` 的 `trim(limit)` 中实现裁剪：在 action 内调用 `useSettingsStore()` 读取默认上限，使用传入的 limit 或 `settings.historyLimit`，对非法值按 1 到 10 取整约束，超出上限时截取保留前 max 条；允许 `history.js` 顶层 import `useSettingsStore`（卡片写法），但不得在模块顶层调用 `useSettingsStore()`，保持依赖方向为 history → settings，不修改 `src/stores/settings.js`，不新增 settings 对 history 的导入。

## 理解题

- [U1] 为什么 `useSettingsStore()` 要在 action 内按需调用，而不是在模块顶层或 store 创建时提前调用？
  - 关键点：模块顶层执行 `useSettingsStore()` 时 Pinia 可能尚未安装/激活（顶层 import 模块本身是允许的，卡片的写法就是顶层 import、action 内调用）；在 action 调用时能拿到当前活动 Pinia 的 settings 实例；按需获取可避免两个 store 在初始化阶段相互等待或形成循环依赖。
- [U2] 为什么依赖方向必须是 history → settings，而不能让 settings 也导入或调用 history？
  - 关键点：互相导入、互相调用会在模块求值和 store 初始化阶段形成循环依赖，可能拿到未初始化完成的 store；settings 是上限的来源，history 是使用者，单向依赖更易推理；需要联动时由组件同时使用两个 store（例如 watch 上限变化后调用 trim）来协调。

## 不检查

- 页面布局、配色、字体和列表样式。
- 本练习没有要求的上限持久化、额外 store 或更多状态流功能。
- `addEntry` 在添加时自动裁剪（裁剪只由 `trim(limit)` 和组件 watch 上限变化触发）。
