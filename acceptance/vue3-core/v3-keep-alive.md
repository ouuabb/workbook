# 验收单：v3-keep-alive

- 练习：`vue3-core/stages/11-builtin-components/83-v3-keep-alive`
- 知识卡：VUE3-11.1.3 KeepAlive 是什么
- 验收版本：1

## 必过项

- [B1] 在 Tab A 把计数点到 2，切到 Tab B 再切回 Tab A，Tab A 计数仍为 2。
- [B2] 在 Tab B 把计数点到 1，切到 Tab A 再切回 Tab B，Tab B 计数仍为 1。
- [B3] 页签按钮的激活样式跟随当前页签；两个页签的计数互不混淆。
- [C1] `src/App.vue` 用 `<KeepAlive>` 包住 `<component :is="tabs[current]" />`，保留 `tabs`、`current` 与页签按钮逻辑；`TabA.vue` 与 `TabB.vue` 的计数逻辑保持原样。

## 理解题

- [U1] `include` 和 `exclude` 按组件的什么字段匹配？支持哪些写法？
  - 关键点：按组件的 `name` 匹配；支持英文逗号分隔字符串、正则表达式或包含两种值的数组。
- [U2] `onActivated` 与 `onDeactivated` 分别在什么时机调用？首次挂载和卸载时还会调用吗？
  - 关键点：`onActivated` 在首次挂载和每次从缓存重新插入时调用；`onDeactivated` 在从 DOM 移除进入缓存和组件卸载时调用；两者也适用于缓存树后代组件。
- [U3] `max` 达到上限后淘汰哪个实例？LRU 的“最近使用”在什么时候更新？
  - 关键点：淘汰最久未访问的实例；每次访问缓存组件更新最近使用顺序，超过上限时从最久未访问的一端淘汰。

## 不检查

- 页面布局、配色、字体、按钮和页签样式。
- 没有要求的 `include`、`exclude`、`max` 实际配置，以及激活/失活钩子日志。
