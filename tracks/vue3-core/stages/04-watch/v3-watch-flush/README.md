# VUE3-4.1.7 watch 的 flush 时机

知识卡：https://cordis.234.wiki/cards/e7b143e4-0b9d-4e58-bb48-8fd0217ee3cf

## 目标

用 flush: post 在 DOM 更新后读取元素尺寸，理解 pre 与 post 的时机差别。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-watch-flush
```

## 任务

在 src/App.vue 中用 { flush: post } 监听 items，在回调里读取 listEl.value 的 scrollHeight 并写入 tip（格式：渲染后高度 N px）；点击「加一行」后验证读到的是渲染后的高度。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 点击「加一行」后 tip 显示「渲染后高度 N px」
- [ ] 继续加行后高度 N 随内容增加
- [ ] 不把 flush 写错成 pre，否则会读到旧高度

## 你可以先看

- 回看知识卡《watch 的 flush 时机》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 里找到 TODO 注释，先只改 TODO 标出的部分
