# script setup

对应线上知识卡：[VUE3R-1.2 script setup](https://cordis.234.wiki/cards/c66e5614-3748-40ad-8500-69ab17b9d5d3)

## 目标

在 script setup 顶层使用 defineOptions、defineProps、defineEmits、defineModel、defineExpose 五类编译宏，并验证默认 v-model 的默认值与双向绑定。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation script-setup-macros
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/MacroChild.vue` 中用 `defineOptions` 把组件名声明为 `ReciteMacroCard`；页面通过 `$options.name` 或编译器写入的 `$options.__name` 显示组件名：设置前由 `__name` 显示文件名推断的 MacroChild，设置后由 `name` 显示 ReciteMacroCard。
2. 用 `defineProps` 声明必填的 `title`（String），并把下面的 `props` 占位替换成 `defineProps` 的返回值。
3. 用 `defineEmits` 声明 `change` 事件，并替换占位 `emit`。
4. 用 `defineModel({ default: '默认模型' })` 声明默认 `v-model`，并替换占位 `model`。
5. 用 `defineModel('step', { type: Number, default: 1 })` 声明具名 `v-model:step`，并替换占位 `step`。
6. 用 `defineExpose` 暴露 `reset`，让父组件可以通过模板 ref 调用。

## 自检

- 子组件标题显示“背诵卡”。
- 子组件“组件名”显示 `ReciteMacroCard`（由 `$options.name` 读取，未写 `defineOptions` 时回退到 `$options.__name`，显示文件名推断的 MacroChild）。
- 页面加载时子组件默认 v-model 输入框显示“默认模型”、step 输入框显示 1，说明两个 `defineModel` 的默认值生效；父组件显示“等待子组件同步”。
- 修改默认 v-model 输入框，父组件的 model 文字同步变化；修改 step 数字输入框，父组件的 step 数值同步变化。
- 点击“count +1 并触发 change”，子组件计数增加，父组件收到事件。
- 点击“调用子组件 reset”，子组件 count 归零。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
