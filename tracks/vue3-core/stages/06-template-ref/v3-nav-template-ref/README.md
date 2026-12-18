# VUE3-6.1 模板 ref：拿到 DOM 和组件实例

- 线上知识卡：[VUE3-6.1 模板 ref：拿到 DOM 和组件实例](https://cordis.234.wiki/cards/5a00ba6d-16cf-41b4-96a9-50203fba7c01)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-core v3-nav-template-ref`

## 任务

1. 在 `src/App.vue` 中给输入框加 `ref="inputEl"`，声明对应 ref 并在 `onMounted` 中聚焦输入框。
2. 输入框 `v-model="text"`，在 `onUpdated` 中把输入框的 `value.length` 写入 `length` ref。
3. 模板显示当前长度与一个“聚焦”按钮，点击按钮再次调用输入框的 `focus()`。

## 自检

- 页面加载后输入框自动获得焦点。
- 输入 `hello` 后页面显示长度为 5；点击“聚焦”后输入框重新获得焦点。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
