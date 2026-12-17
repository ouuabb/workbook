# toRef 是什么

对应线上知识卡：[VUE3-2.3.2 toRef 是什么](https://cordis.234.wiki/cards/de5417c0-b7f5-475c-8526-0e2a4b5c082e)

## 目标

用 `toRef(draft, 'name')` 为 reactive 对象的单个字段创建转发 ref，让输入框和 `draft.name` 保持同步。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-to-ref
```

只想换端口时加 `--port 5174`。

## 任务

1. 把占位的 `const name = ref('未命名')` 改成 `const name = toRef(draft, 'name')`。
2. 实现 `normalize`：`name.value = name.value.trim() || '未命名'`。
3. 保留 `v-model="name"` 与 `draft.name` 的显示不变。

## 自检

- 页面初始显示 `draft.name：未命名`，输入框也是 `未命名`。
- 在输入框输入文字时，`draft.name` 同步变化。
- 输入空白后点击“规范化名称”，输入框和 `draft.name` 都变回 `未命名`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `toRef` 会不会复制一份值？
- [U2] 为什么输入框和 `draft.name` 能保持同步？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
