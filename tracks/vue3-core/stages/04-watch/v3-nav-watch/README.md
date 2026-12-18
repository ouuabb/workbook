# VUE3-4.1 watch：盯住变化再做副作用

- 线上知识卡：[VUE3-4.1 watch：盯住变化再做副作用](https://cordis.234.wiki/cards/ab043e2d-74b6-4323-9147-82356a5f659b)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-core v3-nav-watch`

## 任务

1. 在 `src/App.vue` 中声明 `keyword = ref("")` 与 `logs = ref([])`。
2. 用 `watch` 监听 `keyword`，回调把 `oldValue` 与 `newValue` 拼成一条记录推入 `logs`，带 `immediate: true`。
3. 模板提供输入框与“清空记录”按钮，初始就有一条 `(undefined -> "")` 的记录。

## 自检

- 页面加载后记录列表出现 `undefined → ""`。
- 输入 `a` 后追加 `"" → "a"`，再输入 `ab` 后追加 `"a" → "ab"`。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
