# VUE2-6.3 ref 的封装边界与替代方案

对应线上知识卡：[VUE2-6.3 ref 的封装边界与替代方案](https://cordis.234.wiki/cards/3ce73de4-3ba5-4b21-b266-4b6271a46035)

## 目标

理解 `$refs` 是父组件访问子组件的“后门”；优先让子组件暴露语义化方法，而不是让父组件知道子组件内部结构。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-ref-encapsulation-boundary
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `App.vue` 的 `focusSearch` 中调用 `this.$refs.search.focus()`，在 `selectSearch` 中调用 `this.$refs.search.select()`。
2. 不要访问 `this.$refs.search.$refs.input`，也不要在父组件里直接改子组件的 data。
3. 运行后点击按钮，确认输入框被聚焦或全选。
4. 在 `MyInput.vue` 中再追加一个语义化方法 `clear()`，并在父组件加一个“清空”按钮调用它；保持输入框可聚焦（内部 ref 仍指向 input）。

## 自检

- 父组件只调用 `focus()`、`select()`、`clear()` 这类语义方法。
- 父组件代码里没有出现 `$refs.search.$refs`。
- 三个按钮均生效，控制台没有报错。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么父组件调用 `this.$refs.search.focus()` 比调用 `this.$refs.search.$refs.input.focus()` 更符合封装边界？
- [U2] `MyInput.vue` 的 `clear()` 为什么要通过 `this.$emit('input', '')` 通知父组件，而不是直接修改 `value`？

## 你可以先看

- `src/App.vue`
- `src/MyInput.vue`
