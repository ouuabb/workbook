# 模板 ref 获取组件实例

对应线上知识卡：[VUE3-6.1.3 模板 ref 获取组件实例](https://cordis.234.wiki/cards/7e2ed362-5ae8-4f6b-a63f-755f0a44194b)

## 目标

通过模板 ref 拿到子组件实例，并调用子组件 defineExpose 暴露的 focus 方法。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-template-ref-component
```

只想换端口时加 `--port 5174`。

## 任务

1. 在子组件 `FieldBox.vue` 中补全 `defineExpose({ focus })`，只把 `focus` 暴露给父组件。
2. 在父组件 `App.vue` 中实现 `focusField()`，调用 `fieldRef.value?.focus()`。
3. 点击“让子组件输入框聚焦”，观察光标进入子组件内部的输入框。

## 自检

- 父组件点击按钮后，子组件内部的输入框获得焦点。
- 子组件模板里的输入框可以通过 `focus()` 获得光标。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么写在组件标签上的 `ref` 得到的是子组件实例，而不是子组件根元素 DOM？
- [U2] 为什么子组件必须用 `defineExpose` 暴露 `focus`，父组件才能调用？

## 你可以先看

- `src/components/FieldBox.vue` 的 `TODO`。
- `src/App.vue` 中 `fieldRef` 与 `<FieldBox ref="fieldRef" />` 的对应关系。
