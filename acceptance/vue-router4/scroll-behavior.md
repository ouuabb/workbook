# 验收单：scroll-behavior

- 练习：`vue-router4/stages/05-meta-scroll/13-scroll-behavior`
- 知识卡：ROUTER4-5.3 scrollBehavior 细节
- 验收版本：1

## 必过项

- [B1] 在“模拟”面板依次点击三个按钮，页面“模拟结果”分别显示 `{"top":120}`、`{"el":"#part-2","behavior":"smooth"}`、`{"top":0}`。
- [B2] 在长页面点击“跳到第 2 部分”后，页面滚动到 `#part-2` 对应的“第 2 部分”位置。
- [B3] 从其他页面普通前进到 `/long`（不带 hash）后，页面滚动位置回到顶部，而不是保留之前页面的滚动位置。
- [C1] 只在 `src/router/index.js` 的 `scrollBehavior` 中实现三段式返回值：优先返回 `savedPosition`，其次 `to.hash` 时返回 `{ el: to.hash, behavior: 'smooth' }`，否则返回 `{ top: 0 }`；不改路由表、`App.vue` 和视图文件，不在其他位置手动滚动，不引入额外依赖。

## 理解题

- [U1] 为什么 `scrollBehavior` 要先判断 `savedPosition`，再判断 `to.hash`，最后才返回 `{ top: 0 }`？
  - 关键点：`savedPosition` 只在浏览器后退/前进时存在，表示该历史记录上次的滚动位置，应优先恢复；否则有锚点时滚动到锚点；两者都没有才回到顶部。
- [U2] 为什么返回 `{ el: to.hash, behavior: 'smooth' }` 而不直接返回 `{ top: 0 }` 或手动写 `window.scrollTo`？
  - 关键点：`scrollBehavior` 支持通过选择器指定元素让路由器滚动到对应锚点；`behavior: 'smooth'` 指定平滑滚动；交给路由器统一处理可避免与组件渲染时机冲突。

## 不检查

- 页面布局、配色、字体、长页面的占位高度和按钮样式。
- 本练习没有要求的滚动进度条、返回顶部按钮、懒加载或额外依赖。
