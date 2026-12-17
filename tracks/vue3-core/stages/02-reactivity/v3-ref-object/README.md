# ref 放对象时内部发生什么

对应线上知识卡：[VUE3-2.1.4 ref 放对象时内部发生什么](https://cordis.234.wiki/cards/ee13e6f8-2670-4d81-b335-7983058bf677)

## 目标

验证 `ref(obj)` 既能深层追踪对象属性，也能通过替换 `.value` 整体换掉对象。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-ref-object
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `rename`：修改 `draft.value.title` 为 `'已发布'`。
2. 实现 `addTag`：向 `draft.value.tags` 推入 `'vue'`。
3. 实现 `replaceDraft`：把 `draft.value` 整体替换为 `{ title: '新草稿', tags: [] }`。

## 自检

- 页面初始显示 `标题：草稿，标签：0`。
- 点击“改标题”和“加标签”后页面立即更新。
- 点击“整体替换”后标题回到 `新草稿`、标签数回到 `0`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `ref` 装对象时，`.value` 里实际存的是什么？
- [U2] 为什么修改 `draft.value.title` 和整体替换 `draft.value` 都能让页面更新？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
