# $attrs 是什么

对应线上知识卡：[VUE3-7.3.3 $attrs 是什么](https://cordis.234.wiki/cards/17d38c17-7189-47ad-9f18-941c49148218)

## 目标

对比默认属性透传与手动 v-bind="$attrs"，理解未声明为 props 的属性会落到哪里。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-attrs-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 先看 `TextField.vue`：它保持默认 inheritAttrs，父级传的 placeholder、class 会落到根元素 label 上。
2. 在 `TextFieldForward.vue` 中用 `defineOptions({ inheritAttrs: false })` 关闭自动透传，并把 `v-bind="$attrs"` 绑到内部 input。
3. 父组件给两个组件传入相同的 placeholder 和 class，比较红色边框与占位文案最终落在哪个元素上。

## 自检

- `TextField.vue` 的红框出现在最外层 label 上，input 没有 placeholder。
- `TextFieldForward.vue` 的红框和 placeholder 都出现在内部 input 上。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 对于没有声明为 props 的 `class` 与 `placeholder`，Vue 默认把它们放到哪里？`$attrs` 包含哪些内容？
- [U2] 为什么 `TextFieldForward` 关闭 `inheritAttrs` 后必须在 `input` 上手动写 `v-bind="$attrs"`？

## 你可以先看

- `src/components/TextField.vue` 与 `src/components/TextFieldForward.vue`。
- `src/App.vue` 中两个组件收到的相同属性。
