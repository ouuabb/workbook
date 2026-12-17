# scoped 样式

对应线上知识卡：[VUE3-10.2.2 scoped 样式](https://cordis.234.wiki/cards/00c7d61e-6226-4142-bf65-bcbe0dd0c689)

## 目标

在 `src/App.vue` 中把 `.tag` 样式改为 `scoped`，再用 `:deep()` 穿透到子组件内部，理解编译期属性选择器的边界。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-scoped-style
```

只想换端口时加 `--port 5174`。

## 任务

1. 先观察当前效果：父显示的 `.tag` 规则是全局的，子组件的“子组件标签”也被染成 crimson。
2. 把 `src/App.vue` 末尾的 `<style>` 改成 `<style scoped>`，确认父组件的 `.tag` 不再影响子组件。
3. 仍在这个 scoped 样式里添加 `:deep(.tag) { font-weight: 700; }`，让子组件内部的 `.tag` 变粗。
4. 不修改 `src/ChildPanel.vue` 的样式。

## 自检

- 加上 `scoped` 后，父组件标签仍是 crimson，子组件标签保持 seagreen。
- 加上 `:deep(.tag)` 后，子组件标签变粗，父组件标签仍是 crimson。
- 在浏览器元素面板中，父、子组件元素各自带有不同的 `data-v-*` 属性。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么普通的 `.tag` 规则会污染子组件，而 `<style scoped>` 里的 `.tag` 不会？
- [U2] `:deep(.tag)` 为什么能作用到子组件内部的 `.tag` 元素？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释和 `src/ChildPanel.vue`。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
