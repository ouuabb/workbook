# 验收单：v3-watch-deep

- 练习：`vue3-core/stages/04-watch/32-v3-watch-deep`
- 知识卡：VUE3-4.1.5 watch 的 deep
- 验收版本：1

## 必过项

- [B1] 首屏显示“尚无修改”。
- [B2] 修改 URL 后显示“有未保存修改”。
- [B3] 点击“加参数”后显示“有未保存修改”。
- [C1] 用 `watch(draft, () => { dirty.value = true }, { deep: true })` 监听 `draft`，内部 `url` 或 `params` 变化时把 `dirty` 置为 `true`；不改 `addParam` 与模板。

## 理解题

- [U1] 不加 `deep` 时为什么收不到 `draft.value.url` 或 `params.push` 的变化？
  - 关键点：`watch` 默认浅层比较源引用；`draft.value` 这个对象引用没有变，变的是内部字段，所以不触发；`deep: true` 会递归遍历嵌套属性收集依赖。
- [U2] `deep: true` 的代价与边界是什么？
  - 关键点：深度监听会递归访问嵌套属性收集依赖，对象越大开销越高；能追踪内部属性变化，且整体替换对象引用同样会触发。

## 不检查

- 页面布局、配色、字体、输入框样式和额外装饰。
- 本练习没有要求的保存逻辑、请求或额外依赖。
