# 模板 ref 是什么

对应线上知识卡：[VUE3-6.1.1 模板 ref 是什么](https://cordis.234.wiki/cards/03fb86d7-11d6-4609-a153-ccf50addf72d)

## 目标

用 ref="inputEl" 接住真实输入框，在 onMounted 中自动聚焦，并理解 setup 顶层为什么读到 null。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-template-ref-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 保留 `const inputEl = ref(null)`，模板上的 `ref="inputEl"` 已经写好。
2. 在 `onMounted` 中调用 `inputEl.value?.focus()`，让页面打开后输入框自动获得焦点。
3. 实现 `focusInput()`，点击按钮时再次调用 `inputEl.value?.focus()`。
4. 观察 `firstRead`：它是在 setup 顶层读取的，解释为什么页面显示 `null`。

## 自检

- 页面首次渲染后输入框已经获得焦点，提示从“尚未聚焦”变成“已聚焦”。
- 点击“聚焦输入框”后光标再次进入输入框。
- `inputEl.value` 在 `onMounted` 之后能拿到真实 DOM 元素，而在 setup 顶层是 `null`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么在 `setup` 顶层读取 `inputEl.value` 得到 `null`，而在 `onMounted` 之后能拿到真实输入框？
- [U2] 模板上的 `ref="inputEl"` 与脚本里的 `inputEl` 是如何对应的？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 知识卡“最小示例”里 `ref` 与模板 `ref` 属性的对应关系。
