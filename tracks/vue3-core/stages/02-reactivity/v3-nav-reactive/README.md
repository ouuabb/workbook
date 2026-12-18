# VUE3-2.2 reactive：一组状态的对象盒子

- 线上知识卡：[VUE3-2.2 reactive：一组状态的对象盒子](https://cordis.234.wiki/cards/6168866e-e95b-41d9-ba42-c5743203e719)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-core v3-nav-reactive`

## 任务

1. 在 `src/App.vue` 中用 `reactive` 声明 `state = { name: "", items: [] }`。
2. 实现 `addItem()`：当 `state.name` 非空时把一个新条目推进 `state.items` 并清空输入框。
3. 模板用 `v-model="state.name"` 绑定输入框，用 `v-for` 展示条目，空列表时显示“还没有内容”。

## 自检

- 输入文字并点击“添加”，列表出现该条目，输入框清空。
- 输入为空时点击“添加”，列表保持不变。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
