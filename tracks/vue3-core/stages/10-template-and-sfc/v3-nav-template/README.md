# VUE3-10.1 模板语法：插值、v-bind 与 v-on

- 线上知识卡：[VUE3-10.1 模板语法：插值、v-bind 与 v-on](https://cordis.234.wiki/cards/49edf00b-5f45-4fbc-b017-9a0ebda429f8)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-core v3-nav-template`

## 任务

1. 在 `src/App.vue` 中让 `count` 随“加一”按钮递增，并在插值中显示 `count` 与 `count * 2`。
2. 用 `:class` 在 `count` 为偶数时加 `even` 类，用 `:style` 把颜色绑定为偶数 `green`、奇数 `orange`。
3. 提供一个指向 `#` 的链接，用 `@click.prevent` 阻止跳转并把 `count` 重置为 0。

## 自检

- 初始 `count` 为 0，显示 `0` 与 `0` 且元素为绿色。
- 点击“加一”后显示 `1` 与 `2`，元素变成橙色。
- 点击“重置链接”后回到 0 且地址栏不变。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
