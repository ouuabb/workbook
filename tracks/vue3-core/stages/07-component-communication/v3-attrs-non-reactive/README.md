# $attrs 为什么不是响应式

对应线上知识卡：[VUE3-7.3.4 $attrs 为什么不是响应式](https://cordis.234.wiki/cards/6905b7ed-fe94-4a40-86a4-429284d0623b)

## 目标

观察 useAttrs 的值在 computed 中不会触发更新，而模板直接读取会随父组件重渲染；再把属性声明成 prop 恢复响应式。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-attrs-non-reactive
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `SizeProbe.vue` 中把 `staleSize` 改成 `computed(() => attrs.size)`。
2. 点击父组件按钮把 size 从 sm 切到 lg，观察 computed 读数停在旧值，而模板直接读取的 attrs.size 会更新。
3. 把 size 声明成 prop（`defineProps({ size: { type: String, default: 'md' } })`），并让 computed 改为读取 `props.size`。
4. 再切换 size，确认两个读数都同步更新。

## 自检

- 未声明 prop 时，切换 size 后 computed 读数不变化，模板直接读取会变化。
- 声明 prop 并让 computed 读取 props.size 后，切换 size 时两个读数都变化。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么把 `attrs.size` 放进 `computed` 后，`size` 变了 computed 读数却不更新？
- [U2] 为什么声明成 prop 后让 computed 读取 `props.size` 就能随父组件更新？

## 你可以先看

- `src/components/SizeProbe.vue` 的 `TODO`。
- `src/App.vue` 中切换 size 的按钮。
