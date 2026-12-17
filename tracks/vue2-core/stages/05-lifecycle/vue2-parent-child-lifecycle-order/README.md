# VUE2-5.6 父子组件的生命周期顺序

对应线上知识卡：[VUE2-5.6 父子组件的生命周期顺序](https://cordis.234.wiki/cards/6830fdac-8d51-4526-b665-94cc9c756ddd)

## 目标

同时打印父组件与子组件的钩子，观察挂载、更新和销毁三个场景中父子钩子的先后顺序。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-parent-child-lifecycle-order
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `App.vue` 中补齐 `beforeMount`、`beforeUpdate`、`updated`，每个钩子都调用 `this.log('parent 钩子名')`。
2. 在 `ChildPanel.vue` 中补齐 `beforeMount`、`beforeUpdate`、`updated`、`beforeDestroy`、`destroyed`，每个钩子都调用 `this.log('child 钩子名')`。
3. 运行后按顺序操作：首次挂载、修改文案、隐藏子组件、再显示子组件，记录每次的日志顺序。
4. 把挂载顺序与销毁顺序分别写进 README：谁先 created、谁先 mounted、谁先 beforeDestroy、谁先 destroyed。

## 自检

- 首次挂载时，日志列表按触发先后从上到下显示：父 created/beforeMount 在子 created/beforeMount/mounted 之前，父 mounted 在子 mounted 之后。
- 更新文案时，父 beforeUpdate 在子 beforeUpdate 之前，子 updated 在父 updated 之前。
- 销毁子组件时，子 beforeDestroy/destroyed 完成，父组件本身不销毁。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么挂载时父组件的 `beforeMount` 早于子组件，但父组件的 `mounted` 晚于子组件？
- [U2] 为什么更新时父 `beforeUpdate` 在子 `beforeUpdate` 之前，而子 `updated` 在父 `updated` 之前？

## 你可以先看

- `src/App.vue`
- `src/ChildPanel.vue`
