# VUE3-7.1 props：父传子的只读输入

- 线上知识卡：[VUE3-7.1 props：父传子的只读输入](https://cordis.234.wiki/cards/40a87c55-abce-4f81-bb51-5e2afd87a5fc)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-core v3-nav-props`

## 任务

1. 在 `src/App.vue` 中声明 `count = ref(0)`，把自己的值通过 `:count` 传给子组件 `Counter`。
2. 在 `src/Counter.vue` 中用 `defineProps` 声明 `count`（Number，默认 0），模板显示 props 的值，并提供“加一”按钮向父组件 emit `increment`。
3. 父组件监听 `increment` 并把 `count` 加一；点击“重置”把 `count` 设为 0。

## 自检

- 初始子组件显示 `0`。
- 点击子组件的“加一”后父子都显示 `1`；点击“重置”后父子都显示 `0`。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
