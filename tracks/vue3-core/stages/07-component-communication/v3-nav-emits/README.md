# VUE3-7.2 emits：子组件向父组件汇报

- 线上知识卡：[VUE3-7.2 emits：子组件向父组件汇报](https://cordis.234.wiki/cards/cbabfdd6-c6d4-4e31-946f-9b1aa83cd9e4)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-core v3-nav-emits`

## 任务

1. 在 `src/App.vue` 中声明 `latest = ref("")`，监听子组件 `NameInput` 的 `change` 事件并写入 `latest`。
2. 在 `src/NameInput.vue` 中用 `defineEmits` 声明 `change`，输入框 `v-model="draft"`，监听输入框的 `input` 事件触发 `emit("change", draft)`。
3. 模板显示 `latest`；输入时实时更新。

## 自检

- 初始 `latest` 为空。
- 在子组件输入 `vue` 后父组件显示 `vue`。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
