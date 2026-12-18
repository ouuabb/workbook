# VUE3-1.1 setup：组件的入口

- 线上知识卡：[VUE3-1.1 setup：组件的入口](https://cordis.234.wiki/cards/f8564bc9-ea48-41f2-84da-1f841747d2c0)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-core v3-nav-setup`

## 任务

1. 在 `src/App.vue` 中使用 `export default { setup() { ... } }`，声明 `count = ref(0)` 与 `add()` 方法。
2. 把 `count`、`add` 从 setup 返回，让模板直接读取 `count` 并绑定点击事件。
3. 点击按钮后计数器递增，页面显示最新值。

## 自检

- 页面初始显示 `0`，点击一次按钮变成 `1`。
- 模板里直接写 `{{ count }}` 和 `@click="add"`，脚本里通过 `count.value` 读写。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
