# 自定义指令

对应线上知识卡：[VUE2-1.7 自定义指令](https://cordis.234.wiki/cards/b5cd36a0-7e8c-4883-aa1a-aaea282d73cc)

## 目标

局部注册一个 Vue 2 自定义指令，用 `inserted` 钩子与 `binding.value` 实现自动聚焦，理解 Vue 2 钩子名与 Vue 3 不同。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-custom-directives
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `directives` 里局部注册名为 `focus` 的指令：`inserted(el, binding)` 中，当 `binding.value !== false` 时执行 `el.focus()`。
2. 在模板的输入框上加 `v-focus="autoFocus"`。
3. 在 `update(el, binding)` 中：当 `binding.value` 为真且旧值为假时再次 `el.focus()`；点击“关闭自动聚焦”后再打开，观察是否能重新聚焦。
4. 在“销毁/重建输入框”按钮切换 `v-if` 时，观察 `inserted` 会再次执行。

## 自检

- 页面加载后输入框自动获得焦点，“已聚焦”显示为 `true`。
- 点击“关闭自动聚焦”后，销毁再重建输入框，输入框不会再自动获得焦点。
- 点击“打开自动聚焦”后，重建输入框又能自动获得焦点。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
