# VUE3-1.2 script setup：更省事的组件写法

- 线上知识卡：[VUE3-1.2 script setup：更省事的组件写法](https://cordis.234.wiki/cards/60837a29-3aed-4412-9652-2fda4de11d45)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-core v3-nav-script-setup`

## 任务

1. 在 `src/App.vue` 的 `<script setup>` 中声明 `name = ref("")` 与 `greeting = computed(...)`。
2. 在模板中放一个输入框绑定 `name`，并显示问候语；问候语在 `name` 为空时显示“请输入名字”。
3. 输入名字后问候语实时更新，在输入框前用 label 标注“名字”。

## 自检

- 初始问候语为“请输入名字”，在输入框输入 `Ada` 后显示 `Hello, Ada`。
- script setup 顶层声明不需要 `return`，模板直接使用 `name` 与 `greeting`。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
