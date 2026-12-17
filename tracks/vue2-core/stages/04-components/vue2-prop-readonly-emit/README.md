# VUE2-4.4 prop 只读与子组件回传

对应线上知识卡：[VUE2-4.4 prop 只读与子组件回传](https://cordis.234.wiki/cards/9d9ff2b9-11e3-421c-bd28-054ed7969db0)

## 目标

子组件编辑对象型 prop 时，先拷贝成自己的本地状态，编辑完成后通过事件把新值回传给父组件。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-prop-readonly-emit
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `KeyValueEditor.vue` 的 `watch.value` 中把传入对象深拷贝到 `localRows`，并让 `immediate` 为 true。
2. 在 `save()` 中把 `localRows` 的副本通过 `this.$emit('input', ...)` 交给父组件。
3. 运行后修改价格或库存，点击“保存”，确认父组件上的最新值同步更新。
4. 把 `save` 里的回传对象与 `localRows` 断开引用，避免父组件后续修改影响子组件草稿。

## 自检

- 子组件没有对 `value` 或 `value.price` 直接赋值。
- 修改草稿但未保存时，父组件“最新值”不变；保存后才变化。
- 父组件传入新的 `value` 后，子组件草稿会自动重置为最新值。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么子组件编辑对象 prop 前要先深拷贝出一份 `localRows` 草稿？
- [U2] 为什么 `save()` 回传时还要再拷贝一份对象，而不是直接 `$emit('input', this.localRows)`？
- [U3] `watch.value` 为什么要设置 `immediate: true`？不设置会出现什么现象？
- [U4] 父组件重新传入新的 `value` 对象时，子组件草稿如何保持同步？

## 你可以先看

- `src/App.vue`
- `src/KeyValueEditor.vue`
