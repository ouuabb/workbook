# 验收单：v3-ref-object

- 练习：`vue3-core/stages/02-reactivity/11-v3-ref-object`
- 知识卡：VUE3-2.1.4 ref 放对象时内部发生什么
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `标题：草稿，标签：0`。
- [B2] 点击“改标题”后标题变为 `已发布`，点击“加标签”后标签数变为 `1`。
- [B3] 点击“整体替换”后标题变为 `新草稿`、标签数回到 `0`。
- [C1] 在 `rename`、`addTag`、`replaceDraft` 中分别通过 `draft.value.title = '已发布'`、`draft.value.tags.push('vue')`、`draft.value = { title: '新草稿', tags: [] }` 操作，不替换 `draft` 本身，不改模板和初始 `ref` 定义。

## 理解题

- [U1] `ref` 装对象时，`.value` 里实际存的是什么？
  - 关键点：存入的对象会被 `reactive` 深层代理后存放；对内部属性的读写经过代理被追踪，整体替换 `.value` 也能触发更新。
- [U2] 为什么修改 `draft.value.title` 和整体替换 `draft.value` 都能让页面更新？
  - 关键点：深层属性修改经过嵌套代理触发依赖；整体替换触发 ref 的 `.value` setter，两者都会通知渲染 effect。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的持久化、请求或额外依赖。
