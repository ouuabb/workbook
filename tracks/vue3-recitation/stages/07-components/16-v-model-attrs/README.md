# v-model 与 $attrs

对应线上知识卡：[VUE3R-7.3 v-model 与 $attrs](https://cordis.234.wiki/cards/3613be37-4ed7-40f1-b14e-87be219bd85f)

## 目标

用 defineModel 实现默认和具名 v-model，用 `{ get, set }` 读取修饰符，并用 `useAttrs` 与 `inheritAttrs: false` 手动透传属性。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation v-model-attrs
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/ModelChild.vue` 用 `defineModel()` 声明默认 `v-model`，替换占位的 `title` ref。
2. 把占位的 `label` 替换成具名 `v-model:label` 的模型声明：调用 `defineModel` 时传入模型名 `'label'`，第二个参数传选项对象，并解构出模型值和修饰符；选项包含 `type: String`、`default: ''` 以及 `get`、`set`。`get` 和 `set` 都要读取修饰符的 `upper`：为 true 时转大写，否则原样返回，不能无条件 `toUpperCase()` 硬编码。
3. 实现 `onLabelInput`：把 `event.target.value` 写入 `label`。
4. 在 `ModelChild.vue` 顶层加 `defineOptions({ inheritAttrs: false })`。
5. 从 `vue` 导入 `useAttrs`，把占位的 `const attrs = {}` 改成 `const attrs = useAttrs()`。
6. 按模板里的 TODO，在根元素 `div.counter` 上手动加 `v-bind="$attrs"`，让父级的 class、style、data-note 落到根元素。

## 自检

- 页面加载后 title 输入框和父组件 title 都显示 Vue 3；父组件 label 显示 `props`，子组件 label 输入框显示 `PROPS`（`get` 按 `.upper` 修饰符转成大写）。
- 修改 title 输入框后父组件 title 同步变化；在 label 输入框输入 abc 后子组件和父组件都显示 ABC，因为 `v-model:label.upper` 的修饰符被 `get`/`set` 读取。
- 子组件根元素带有 outer-class、红色文字样式和 data-note 备注 A。
- 点击“切换备注”后父组件 note 变为备注 B，子组件显示的 `attrs['data-note']` 同步变为备注 B。
- 检查代码：`get` 和 `set` 都只在 `labelModifiers.upper` 为真时转大写；临时去掉父级的 `.upper` 修饰符（验证后恢复）再输入，不应被强制转成大写。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
