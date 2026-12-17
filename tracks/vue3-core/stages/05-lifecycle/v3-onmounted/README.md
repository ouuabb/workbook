# VUE3-5.1.2 onMounted

知识卡：https://cordis.234.wiki/cards/6a2f73cc-c67d-40db-8121-e7332aa0a40f

## 目标

用 onMounted 在真实 DOM 就绪后访问模板 ref，完成聚焦与宽度测量。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-onmounted
```

## 任务

在 src/App.vue 中补全 onMounted：聚焦 inputEl 并写入 width。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 页面加载后输入框自动获得焦点
- [ ] 输入框宽度显示为大于 0 的像素值
- [ ] 点击「聚焦」按钮可以再次聚焦，控制台没有对 null 读取属性的报错

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么要在 `onMounted` 里访问模板 ref，而不是在 `setup` 顶层直接访问？
- [U2] 为什么读取宽度前需要判空？

## 你可以先看

- 回看知识卡《onMounted》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 及子组件里找到 TODO 注释，先只改 TODO 标出的部分
