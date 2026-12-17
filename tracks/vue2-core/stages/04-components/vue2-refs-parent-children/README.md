# VUE2-4.9 $refs 与 $parent/$children

对应线上知识卡：[VUE2-4.9 $refs 与 $parent/$children](https://cordis.234.wiki/cards/fbeb7010-0f73-4b42-a9f8-6c0ce9fe83b4)

## 目标

父组件通过 `ref` 访问子组件实例并调用其方法，同时理解应优先把能力封装成子组件自己的方法，而不是让父组件深入操作其内部 DOM。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-refs-parent-children
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `App.vue` 的 `focusInput` 中调用 `this.$refs.urlInput.focus()`。
2. 在 `selectInput` 中调用 `this.$refs.urlInput.select()`。
3. 运行后点击两个按钮，确认输入框被聚焦或全选，且页面显示最后一次操作。
4. 思考：为什么父组件不直接写 `this.$refs.urlInput.$refs.input.focus()`？把答案写在 README 或代码注释里。

## 自检

- 两个按钮分别产生聚焦和全选效果。
- 父组件只调用子组件暴露的方法，没有访问子组件的内部 `$refs`。
- 最后一次操作文字随点击更新。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么父组件应调用 `this.$refs.urlInput.focus()`，而不是直接写 `this.$refs.urlInput.$refs.input.focus()`？
- [U2] `this.$refs.urlInput` 在什么时候才可用？为什么不能在 `created` 里直接调用？
- [U3] 子组件里的 `focus()` 与 `select()` 是如何操作到真正的 input 元素的？
- [U4] `$refs` 为什么不适合直接用在模板表达式或 `computed` 中做响应式数据？

## 你可以先看

- `src/App.vue`
- `src/MyInput.vue`
