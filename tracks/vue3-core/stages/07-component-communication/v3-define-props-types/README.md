# defineProps 的类型声明

对应线上知识卡：[VUE3-7.1.3 defineProps 的类型声明](https://cordis.234.wiki/cards/f300ac2d-49c8-4767-accf-d169575b1d4b)

## 目标

使用 TypeScript 的 interface 声明 props 类型，并用 withDefaults 给可选 props 提供默认值。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-define-props-types
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `TypedPanel.vue` 中写 `interface Props`：`title: string`、`tone?: string`、`rows?: string[]`。
2. 用 `defineProps<Props>()` 接收 props。
3. 用 `withDefaults` 为 `tone` 提供 `'default'`，为 `rows` 提供工厂函数 `() => []`。
4. 对照父组件中“完整传参”和“不传参”的两个实例，观察默认值。

## 自检

- 完整传参实例显示传入的 title、tone、rows。
- 不传参实例不报错，`tone` 显示 default，rows 显示为空。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `Props` 类型里 `rows` 已经是可选的，为什么运行时仍然需要 `withDefaults` 提供默认值？
- [U2] 如果把 `withDefaults` 中 `tone` 的默认值删掉，模板里为什么需要兼容 `undefined`？

## 你可以先看

- `src/components/TypedPanel.vue` 的 `TODO` 与 `withDefaults` 调用。
- `src/App.vue` 中两个 `<TypedPanel>` 实例的传参差异。
