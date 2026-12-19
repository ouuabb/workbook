# 验收单：v3-setup-return-template

- 练习：`vue3-core/stages/01-setup/04-v3-setup-return-template`
- 知识卡：VUE3-1.1.4 setup 的返回值如何暴露给模板
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `count：0`、`double：0`。
- [B2] 点击“加 1”后 `count` 与 `double` 同时更新，`double` 始终为当前 `count` 的两倍，模板里没有写 `.value`。
- [C1] 用 `ref(0)` 创建 `count`，用 `computed(() => count.value * 2)` 创建 `double`，实现 `increment` 使 `count.value` 加 1，并把 `count`、`double`、`increment` 一起返回，删掉占位返回，不改模板结构。

## 理解题

- [U1] 为什么模板里可以直接写 `count` 和 `double`，而 `setup()` 的脚本里访问它们要写 `.value`？
  - 关键点：`setup()` 返回对象中的顶层 ref 会在模板渲染上下文中自动解包；脚本中拿到的是 ref 对象本身，需要 `.value` 读写。
- [U2] 如果 `setup()` 返回时漏掉 `double`，模板会出现什么现象？
  - 关键点：模板访问不到该成员，渲染为空或 `undefined`，并会产生属性未定义的 Vue 警告。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的其他派生值、组件拆分或额外依赖。
