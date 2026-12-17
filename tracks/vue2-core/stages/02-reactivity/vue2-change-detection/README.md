# 数组与对象的变更检测

对应线上知识卡：[VUE2-2.3 数组与对象的变更检测](https://cordis.234.wiki/cards/bdc12601-5ca0-4ee7-96ef-bafadc9fe40f)

## 目标

用被 Vue 2 包裹的数组变更方法（`push`、`splice`）与对象 `$set` / `$delete`，完成列表删除与标记。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-change-detection
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `removeById(id)`：先 `findIndex`，找到后用 `this.items.splice(index, 1)` 删除。
2. 实现 `setActive(id)`：用 `this.$set(this.activeById, id, true)` 标记该项已激活。
3. 实现 `clearActive()`：用 `this.$delete(this.activeById, id)` 逐个清空，或整体替换为空对象。
4. 实现 `appendItem()`：用 `this.items.push({ id: 'r3', label: '新请求' })` 追加一项。

## 自检

- 点击“删除请求二”后，列表只剩“请求一”，页面长度同步变化。
- 点击某行的“标记已激活”后，激活列表里出现对应 id；已激活项按钮显示“已激活”。
- 点击“清空激活”后，激活列表变回“（无）”。
- 点击“追加一项”后，列表增加“新请求”，序号连续。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `this.items.splice(index, 1)` 能触发页面更新，而 `this.items[0] = ...` 不会？
- [U2] 为什么 `setActive` 给 `activeById` 新增键必须用 `this.$set`？`activeIds` 会因此发生什么？
- [U3] `clearActive` 用 `this.$delete` 逐个删除与整体替换为空对象各有什么效果？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
