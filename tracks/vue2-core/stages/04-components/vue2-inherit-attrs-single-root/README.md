# VUE2-4.8 inheritAttrs 与多根节点限制

对应线上知识卡：[VUE2-4.8 inheritAttrs 与多根节点限制](https://cordis.234.wiki/cards/9fb9b705-eadc-49ef-84f6-58cf229d7ffc)

## 目标

在单根节点前提下，用 `inheritAttrs: false` 把透传属性精准落到内部 input；并体会 Vue 2 组件必须只有一个根节点的限制。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-inherit-attrs-single-root
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `SearchPanel.vue` 中保持唯一根节点，给内部 `input` 加上 `v-bind="$attrs"`。
2. 运行后确认父组件传入的 `id`、`data-testid`、`aria-label`、`placeholder` 都落在内部 input 上，而不是外层 `div` 上；`class` 按 Vue 2 规则合并到组件根元素（`class`/`style` 不进入 `$attrs`）。
3. 临时再包一个并列根节点，观察开发环境的 “Multiple root nodes” 警告，然后撤销。
4. 在 `SearchPanel.vue` 中写一句注释，说明为什么 Vue 2 组件不能有多个根节点。

## 自检

- 组件只有一个根元素，`$attrs` 绑定在内部 input 上。
- DevTools 里 input 拥有 id、data-testid、aria-label 和 placeholder；根元素 `div.search-wrap` 上合并了父组件传入的 `class="search-input"`。
- 外层 wrapper 上没有重复的 id、data-testid、aria-label；撤销多根实验后控制台没有多根警告。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `class` 和 `style` 不会出现在 `$attrs` 里？`inheritAttrs: false` 对它们有影响吗？
- [U2] `inheritAttrs: false` 与 `v-bind="$attrs"` 配合解决了什么问题？
- [U3] Vue 2 的组件为什么只能有一个根节点？多根节点会发生什么？
- [U4] 为什么本练习的 `v-model="keyword"` 在把 `$attrs` 绑到内部 input 后仍能工作？

## 你可以先看

- `src/App.vue`
- `src/SearchPanel.vue`
