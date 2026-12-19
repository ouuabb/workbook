# 验收单：v3-ref-vs-reactive

- 练习：`vue3-core/stages/02-reactivity/19-v3-ref-vs-reactive`
- 知识卡：VUE3-2.3.1 ref 与 reactive 怎么选
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `entries：A` 和 `keyword：（空）`。
- [B2] 点击“整体替换 entries”后显示 `entries：B,C`；点击“更新 keyword”后显示 `keyword：vue`。
- [C1] 用 `ref(['A'])` 创建 `entries`，在 `replaceEntries` 中通过 `entries.value = ['B', 'C']` 整体替换；用 `reactive({ keyword: '', onlyActive: false })` 创建 `filter`，在 `updateKeyword` 中直接赋值 `filter.keyword = 'vue'`，不改模板结构。

## 理解题

- [U1] 为什么 `entries` 用 `ref` 而 `filter` 用 `reactive`？
  - 关键点：`entries` 需要整体替换，`ref` 的 `.value` setter 能拦截替换；`filter` 是一组互相关联的字段，用 `reactive` 直接读写属性更自然；按是否整体替换和是否一组字段来选择。
- [U2] 如果 `entries` 改用 `reactive` 数组并整体替换变量，会有什么问题？
  - 关键点：整体替换变量会换成新代理，原依赖仍指向旧代理，导致更新丢失；`ref` 保留同一容器、替换 `.value` 可正常触发。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的筛选逻辑、持久化或额外依赖。
