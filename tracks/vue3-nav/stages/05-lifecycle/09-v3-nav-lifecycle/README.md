# VUE3-5.1 生命周期：在固定时机干活

- 线上知识卡：[VUE3-5.1 生命周期：在固定时机干活](https://cordis.234.wiki/cards/f97757d7-4885-44b4-8ca9-1db09a9fb8c2)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-nav v3-nav-lifecycle`

## 任务

1. 在 `src/App.vue` 中，用 `show = ref(true)` 控制子组件 `Child` 的显示。
2. 在 `Child` 中注册 `onMounted`、`onUpdated`、`onUnmounted`，通过 `emit('log', ...)` 把对应记录交给父组件，由父组件的 `@log` 处理函数推入 `logs` 数组。
3. 点击“切换子组件”显示或隐藏 Child；Child 接受 `label` prop，点击 Child 内按钮在 `A` 与 `B` 之间切换，并通过 `update:label` 事件通知父组件修改 `label`，以此触发更新。

## 自检

- 页面加载后日志出现 `mounted`。
- 点击 Child 中的“更新 label”后日志出现 `updated`。
- 点击“切换子组件”隐藏后日志出现 `unmounted`；再次显示后追加新的 `mounted`。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
