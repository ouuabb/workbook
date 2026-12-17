# script setup 的组件名与 defineOptions

对应线上知识卡：[VUE3-1.2.3 script setup 的组件名与 defineOptions](https://cordis.234.wiki/cards/803700b1-6de7-45d3-a886-79219dc4c8b0)

## 目标

在 `<script setup>` 中用 `defineOptions` 声明组件名，并观察组件名不再由文件名推断。本题不涉及属性透传。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-define-options-name
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `ButtonBase.vue` 顶层调用 `defineOptions({ name: 'BaseButton' })`（宏不需要 import）。
2. 不要写 `export default`。
3. 不要修改 `App.vue` 的 import 和模板结构。

## 自检

- 页面正常显示按钮和“点我”。
- Vue DevTools 里组件名是 `BaseButton`；不写 `defineOptions` 时，组件名会按文件名推断为 `ButtonBase`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 如果 `ButtonBase.vue` 不写 `defineOptions`，组件名默认会是什么？为什么？
- [U2] `defineOptions` 是什么，需要从 `'vue'` 引入吗？

## 你可以先看

- `src/ButtonBase.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。

## 相关练习

- `inheritAttrs` 与 `v-bind="$attrs"` 在 VUE3-7.3.5。
