# $slots 判断插槽是否存在

对应线上知识卡：[VUE3-8.1.4 $slots 判断插槽是否存在](https://cordis.234.wiki/cards/f5a68827-8327-4c89-b0b3-201591936481)

## 目标

用 $slots 判断父组件是否传入 actions、footer 插槽，并用 v-if 控制外层容器，避免空壳元素进入 DOM。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-slots-existence
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `CardBox.vue` 中给 actions 外层容器加上 `v-if="$slots.actions"`。
2. 给 footer 外层容器加上 `v-if="$slots.footer"`。
3. 点击父组件的两个开关，分别切换是否传入 actions、footer 插槽。
4. 打开浏览器开发者工具 Elements 面板，确认不传插槽时对应外层容器完全不存在。

## 自检

- 两个开关都打开时，actions 和 footer 容器及其内容都显示。
- 关闭某个开关后，页面和 DOM 里对应的外层容器都消失。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `$slots.actions` 在什么时候为真、什么时候为假？
- [U2] 为什么用 `v-if` 控制外层容器，而不是只用 CSS 隐藏或只控制插槽内容？

## 你可以先看

- `src/components/CardBox.vue` 中两个外层容器与 `TODO`。
- `src/App.vue` 中切换插槽是否传入的按钮。
