# inheritAttrs 与 v-bind="$attrs"

对应线上知识卡：[VUE3-7.3.5 inheritAttrs 与 v-bind="$attrs"](https://cordis.234.wiki/cards/ee456c18-0773-499d-b435-4cd7de3b4de4)

## 目标

关闭默认属性透传，把 $attrs 显式绑定到内部 button，让 type、aria-label 和 click 监听都落到正确的元素上。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-inherit-attrs-bind
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `WrapButton.vue` 中用 `defineOptions({ name: 'WrapButton', inheritAttrs: false })` 关闭自动透传。
2. 给内部的 `<button>` 绑定 `v-bind="$attrs"`。
3. 父组件传入 `type="button"`、`aria-label` 和 `@click`，点击按钮检查计数是否增加。
4. 用开发者工具确认属性只出现在 button 上，外层包裹元素没有重复属性。

## 自检

- 点击按钮后父组件 clickCount 加 1。
- button 上有 `type="button"` 和 aria-label，外层元素没有这些属性。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 关闭 `inheritAttrs` 后，如果不手动绑定 `v-bind="$attrs"`，`type`、`aria-label` 与 `click` 监听会怎样？
- [U2] 为什么把 `$attrs` 绑定到内部 `button` 后，父级的 `@click` 会在按钮上触发？

## 你可以先看

- `src/components/WrapButton.vue` 的两个 `TODO`。
- `src/App.vue` 中传给 `<WrapButton>` 的三个属性。
