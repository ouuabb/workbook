# 验收单：v3-watch-sources

- 练习：`vue3-core/stages/04-watch/29-v3-watch-sources`
- 知识卡：VUE3-4.1.2 watch 的四种源
- 验收版本：1

## 必过项

- [B1] 切换 `method` 下拉框时只追加 `method: 旧值 → 新值` 日志，不出现 `ref` 或 `array` 日志。
- [B2] 切换“只看成功”时只追加 `array: 关键字 / okOnly` 日志，不出现 `ref` 或 `method` 日志。
- [B3] 输入关键字时追加 `ref: 新值` 与 `array: 关键字 / okOnly` 两条日志，不出现 `method` 日志。
- [C1] 分别建立 `watch(keyword, (next) => ...)` 追加 `ref: ${next}`、`watch(() => filters.method, (next, prev) => ...)` 追加 `method: ${prev} → ${next}`、`watch([keyword, () => filters.okOnly], ([kw, ok]) => ...)` 追加 `array: ${kw} / ${ok}`，用 `logs.value.push(...)` 记录，不额外写其他监听或改模板。

## 理解题

- [U1] getter 源与 ref 源的监听范围有什么不同？
  - 关键点：直接传 ref 监听整个 ref 的 `.value`；传 getter 时只追踪 getter 执行中读取到的属性（这里是 `filters.method`），只有该返回值变化才触发。
- [U2] 数组源的回调参数是什么？何时触发？
  - 关键点：回调参数是按源顺序排列的新值数组（以及旧值数组）；任一源变化都会触发一次，回调能拿到所有源对应的当前值。

## 不检查

- 页面布局、配色、字体、下拉框样式和额外装饰。
- 本练习没有要求的日志持久化、搜索逻辑或额外依赖。
