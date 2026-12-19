# 验收单：vue2-computed-basics

- 练习：`vue2-core/stages/03-computed-watch/12-vue2-computed-basics`
- 知识卡：VUE2-3.1 computed 是什么
- 验收版本：1

## 必过项

- [B1] 初始两条记录（一条 200、一条 500）时，页面显示总请求数 `2`、成功率 `50%`、最近一条 `/api/users`。
- [B2] 点击“追加成功请求”后总请求数立即变为 `3`、成功率变为 `67%`，最近一条变为新追加的请求（历史列表首项）；再点击“追加失败请求”后总请求数、成功率与最近一条同步变化。
- [B3] 追加记录过程中页面不出现 `NaN`；连续切分成功/失败记录后统计数字始终与 `history` 中的记录一致。

- [C1] 在 `src/App.vue` 的 `computed` 中实现 `totalRequests` 返回 `this.history.length`，`successRate` 空数组返回 `0`、否则返回 `Math.round(2xx 数量 / 总数 * 100)`，`latestRequest` 返回 `this.history[0] || null`；不改 `history` 初始数据与 `addSuccess`/`addFailure` 的更新方式，不引入额外依赖。

## 理解题

- [U1] `computed` 中的 `totalRequests`、`successRate` 与直接写在 `data` 里的值有什么本质区别？
  - 关键点：`computed` 是从已有响应式数据（`history`）推导出来的派生值，依赖变化时自动重新计算；不需要手动在每次 `push`/替换时同步维护；写在 `data` 里的值需要自己保证与 `history` 一致。
- [U2] 计算成功率时为什么要先判断 `history` 是否为空？
  - 关键点：空数组时 `0 / 0` 得到 `NaN`，再经 `Math.round` 仍是 `NaN`，页面上会显示 `NaN`；空数组应直接返回 `0`，避免除零。
- [U3] 为什么 `latestRequest` 用 `this.history[0] || null`，而不是在新增时手动记录“最新一条”？
  - 关键点：`latestRequest` 直接读取 `history` 首项，任何对 `history` 的更新（追加成功、追加失败）都会自动反映到最近一条；用 `|| null` 处理空数组，模板里判断 `latestRequest` 是否存在后安全显示“暂无”。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的请求接口、图表、分页或额外依赖。
