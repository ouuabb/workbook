# VUE2-5.1 生命周期总览

对应线上知识卡：[VUE2-5.1 生命周期总览](https://cordis.234.wiki/cards/e06ff80c-f841-4fc4-b151-4075967c600c)

## 目标

通过一个探针组件，把创建、挂载、更新、销毁四个阶段的 8 个生命周期钩子全部打点，观察它们触发时机。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-lifecycle-overview
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `LifecycleProbe.vue` 中补齐 `beforeCreate`、`beforeMount`、`mounted`、`beforeUpdate`、`updated`、`beforeDestroy`、`destroyed` 并打点：`beforeCreate` 时 methods 尚未初始化，不能调用 `this.log`，直接 `this.$emit('log', 'beforeCreate')`；其余钩子调用 `this.log('钩子名')`。
2. 运行后点击“隐藏 / 显示探针”，观察创建和销毁阶段钩子的先后顺序。
3. 点击“修改 label”，观察 `beforeUpdate` 与 `updated` 的触发时机，并确认 `beforeUpdate` 时页面还是旧文字。
4. 对照控制台日志，把 8 个钩子按触发顺序写进 README。

## 自检

- 首次渲染后，日志列表按触发先后从上到下显示 beforeCreate、created、beforeMount、mounted。
- 修改 label 时日志按顺序追加 beforeUpdate、updated。
- 隐藏组件时出现 beforeDestroy、destroyed；再次显示会重新经历创建阶段。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `beforeUpdate` 与 `updated` 的触发时机有什么区别？为什么 `beforeUpdate` 执行时页面上仍是旧文字？
- [U2] 为什么隐藏探针后再显示会重新经历创建、挂载阶段，而不是只触发挂载？

## 你可以先看

- `src/App.vue`
- `src/LifecycleProbe.vue`
