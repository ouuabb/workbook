# 验收单：vue2-watch-old-new-async

- 练习：`vue2-core/stages/03-computed-watch/21-vue2-watch-old-new-async`
- 知识卡：VUE2-3.10 watch 的新旧值、异步与批处理
- 验收版本：1

## 必过项

- [B1] 点击“应用预设”后 `changes` 只增加 1 条，内容为 `30000 → 26000`（只记录同轮两次赋值合并后的最终结果），`preview` 显示 `26000`。
- [B2] 点击“应用预设”后“回调内读到的 DOM”仍是更新前的旧文本（如 `30000`），而“$nextTick 后读到的 DOM”是更新后的新文本 `26000`。
- [B3] 在输入框手动输入 `1000` 后 `preview` 变为 `1000`，`changes` 追加一条 `26000 → 1000`（或当前旧值 → `1000`），两个 DOM 记录也分别反映旧文本与新文本。

- [C1] 在 `src/App.vue` 的 `watch.timeout(next, previous)` 中先 `this.preview = next`，再往 `this.changes` push `previous + ' → ' + next`，立即读取 `#preview-text` 的 `textContent` 存入 `domInWatch`，并在 `this.$nextTick` 中再读一次存入 `domAfterTick`；`applyPreset` 同一轮连续赋值 `this.timeout = 25000`、`this.timeout = 26000`；不改模板与 `data` 初值，不引入额外依赖。

## 理解题

- [U1] 为什么 `applyPreset` 同一轮连续赋值 `25000` 和 `26000`，watch 回调却只触发一次且新值是 `26000`？
  - 关键点：Vue 2 的 watcher 默认异步批处理更新，同一事件循环/同一 tick 内多次修改同一依赖会去重合并；更新队列刷新时只按最终值执行一次回调；中间值 `25000` 不会单独触发回调。
- [U2] 为什么 watch 回调里立即读取 `#preview-text` 的 `textContent` 得到旧文本，而 `$nextTick` 里读到新文本？
  - 关键点：数据变化后 Vue 的 DOM 更新是异步的，watch 回调执行时 DOM 尚未 patch，页面仍是旧内容；`$nextTick` 在 DOM 更新完成后的回调中执行，此时读取到的是更新后的文本。
- [U3] watch 回调的 `previous` 与 `next` 在 `applyPreset` 中分别是什么？
  - 关键点：`previous` 是变化前记录的旧值（初始 `30000`），`next` 是本轮刷新后的最终值 `26000`；记录为“旧 → 新”；同轮多次赋值不会把中间值 `25000` 当作 `previous`。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的 `flush` 配置、`$nextTick` 返回 Promise 用法或额外依赖。
