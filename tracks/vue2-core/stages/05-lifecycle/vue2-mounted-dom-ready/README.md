# VUE2-5.2 mounted 与 DOM 就绪

对应线上知识卡：[VUE2-5.2 mounted 与 DOM 就绪](https://cordis.234.wiki/cards/4deb0a93-4f16-4f61-bc63-709b61674bf3)

## 目标

在 mounted 中读取真实 DOM 尺寸并监听窗口大小变化，在 beforeDestroy 中清理监听，理解“DOM 就绪”和“必须清理”的配合。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-mounted-dom-ready
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `MyLayout.vue` 的 `mounted` 中调用 `this.measure()`，并用 `window.addEventListener('resize', this.measure)` 监听窗口变化。
2. 在 `beforeDestroy` 中移除 resize 监听，避免组件销毁后继续执行。
3. 运行后调整浏览器窗口大小，确认“侧栏宽度”的测量值始终等于左侧 aside 的实际宽度（模板中 aside 固定 120px，不随窗口变化），且 resize 回调执行无报错。
4. 点击“隐藏布局”再显示，确认隐藏后 resize 不再影响已销毁的实例。

## 自检

- mounted 执行后侧栏宽度不是 0，且等于左侧 aside 的实际宽度。
- 调整浏览器窗口大小时，侧栏宽度测量值保持与 aside 实际宽度一致（固定 120px，不随窗口变化），且不报错。
- 隐藏布局后调整窗口大小不再报错，也没有残留监听。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么读取侧栏宽度和绑定 `resize` 监听要放在 `mounted` 里，而不是 `created` 里？
- [U2] 为什么 `beforeDestroy` 必须移除 `resize` 监听，而且移除时传的处理函数要与注册时是同一个引用？

## 你可以先看

- `src/App.vue`
- `src/MyLayout.vue`
