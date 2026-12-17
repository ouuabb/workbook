# 模板 ref 获取 DOM

对应线上知识卡：[VUE3-6.1.2 模板 ref 获取 DOM](https://cordis.234.wiki/cards/d7f0f614-60e2-4e7d-975b-da220cd48a64)

## 目标

给可滚动列表绑定模板 ref，追加数据后等待 nextTick 再读取真实布局并滚动到底部。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-template-ref-dom-api
```

只想换端口时加 `--port 5174`。

## 任务

1. 给可滚动列表绑定 `ref="listEl"`（模板里已保留 ref，确认它指向滚动容器）。
2. 实现 `grow()`：向 `rows` 追加一行，然后 `await nextTick()`。
3. 调用 `nextTick()` 后读取 `listEl.value.scrollHeight`，把它显示到页面，并用 `scrollTop = scrollHeight` 滚到最新行。
4. 多点击几次，比较显示的高度值与列表行数。

## 自检

- 每点一次“追加一行”，列表多一行并且自动滚动到底部。
- 页面显示的 `scrollHeight` 随行数增加而变化。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么向 `rows` 追加一行后必须等 `await nextTick()` 才能读到新行对应的 `scrollHeight`？
- [U2] 如果不等 `nextTick` 就直接读取 `listEl.value.scrollHeight` 和设置 `scrollTop`，会看到什么？

## 你可以先看

- `src/App.vue` 中的 `grow()` 与 `TODO` 注释。
- 知识卡“边界与常见错误”中关于更新时机和 DOM 读数的那一条。
