# 验收单：v3-watch-immediate

- 练习：`vue3-core/stages/04-watch/31-v3-watch-immediate`
- 知识卡：VUE3-4.1.4 watch 的 immediate
- 验收版本：1

## 必过项

- [B1] 首屏草稿显示“旧名字”，`runs` 显示 1 次。
- [B2] 点击“切换数据源”后草稿变为“另一个集合”，`runs` 变成 2 次。
- [C1] 用 `watch(source, (next) => { draft.name = next.name; runs.value += 1 }, { immediate: true })` 复用同一段同步逻辑；不在 `setup` 里手动再调用一次同步函数，不改 `switchSource` 与模板。

## 理解题

- [U1] `immediate: true` 起了什么作用？
  - 关键点：在 watcher 注册时立即用当前值执行一次回调，之后源变化继续触发；初始化与后续变化因此共用同一段同步逻辑。
- [U2] 为什么不要在 `setup` 里手动再调用一次同步函数？
  - 关键点：`immediate` 已经执行了一次初始化同步，再手动调用会重复执行副作用，使 `runs` 多计数一次并可能重复写入。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的持久化、深度监听或额外依赖。
