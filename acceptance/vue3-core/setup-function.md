# 验收单：setup-function

- 练习：`vue3-core/stages/01-setup/01-setup-function`
- 知识卡：VUE3-1.1.1 setup 是什么
- 验收版本：1

## 必过项

- [B1] `setup()` 中的 `count` 初始值为 0；页面加载后在计数区域显示 0。
- [B2] 点击“加 1”后页面显示的数字增加 1，连续点击继续增加。
- [C1] 只在 `src/App.vue` 的 TODO 范围内完成；保留 `setup()` 返回模板所需成员的写法，不改 `src/main.js` 和入口页面，不引入额外依赖。

## 理解题

- [U1] 为什么模板里可以直接写 `count`，而在 `setup()` 的 JavaScript 代码里必须写 `count.value`？
  - 关键点：模板会解包顶层 ref；`setup()` 返回的 ref 会被自动解包；JavaScript 中保留 ref 对象，需要 `.value`。
- [U2] 为什么把 `count` 从 `ref(0)` 换成普通 `let count = 0` 后，点击按钮页面不再更新？
  - 关键点：普通变量不是响应式；点击只改了变量；没有触发 Vue 的依赖更新和重新渲染。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的路由、Pinia、组件拆分或额外功能。
