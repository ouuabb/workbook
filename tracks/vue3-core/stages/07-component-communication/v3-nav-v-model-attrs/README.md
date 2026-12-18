# VUE3-7.3 v-model 与 $attrs：双向绑定和属性透传

- 线上知识卡：[VUE3-7.3 v-model 与 $attrs：双向绑定和属性透传](https://cordis.234.wiki/cards/c36b6117-f2bd-45ca-a6e7-d68d16d4fdaa)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-core v3-nav-v-model-attrs`

## 任务

1. 在 `src/TitleInput.vue` 中用 `defineModel("title", { type: String, default: "" })` 声明标题模型，输入框 `v-model="title"`。
2. 在 `src/App.vue` 中用 `<TitleInput v-model:title="title" />` 绑定标题，并显示 `title` 的当前值。
3. 在 `src/App.vue` 中再放一个包装输入框 `Field`（`inheritAttrs: false` + `v-bind="$attrs"`），传 `placeholder="备注"`，确认占位符落在内部 `input` 上。

## 自检

- 在 TitleInput 输入 `设置` 后父组件显示 `设置`；修改父组件按钮预设的 title 后子输入框同步更新。
- Field 外层不接收 placeholder 属性，内部 input 显示占位符“备注”。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
