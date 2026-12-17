# script setup 的组件名与 defineOptions

对应线上知识卡：[VUE3-1.2.3 script setup 的组件名与 defineOptions](https://cordis.234.wiki/cards/803700b1-6de7-45d3-a886-79219dc4c8b0)

## 目标

在 `<script setup>` 中用 `defineOptions` 声明组件名和 `inheritAttrs`，并手动透传 `$attrs`。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-define-options-name
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `BaseButton.vue` 顶层调用 `defineOptions({ name: 'BaseButton', inheritAttrs: false })`（宏不需要 import）。
2. 在 `BaseButton.vue` 的 `<button>` 上用 `v-bind="$attrs"` 把父组件传入的属性透传到按钮。
3. 不要修改 `App.vue` 中传给 `BaseButton` 的属性。

## 自检

- 页面按钮的 DOM 上能看到 `title="透传标题"` 和 `aria-label="透传按钮"`。
- Vue DevTools 里组件名是 `BaseButton`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么声明了 `inheritAttrs: false` 后必须手动 `v-bind="$attrs"`？
- [U2] `defineOptions` 是什么，需要从 `'vue'` 引入吗？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
