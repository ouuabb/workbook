# emits

对应线上知识卡：[VUE3R-7.2 emits](https://cordis.234.wiki/cards/c11b5f6d-ef3d-4dff-8461-6054c2740693)

## 目标

用 defineEmits 声明和校验自定义事件，观察 validator 返回 false 时只警告、不阻止事件发出，理解 emits 与 $attrs 的分工，以及业务校验要由父组件显式处理。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation emits-declare
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/EmitChild.vue` 用 `defineEmits` 对象声明 `save`（校验函数要求 payload 是非空字符串）和 `cancel`（写 `null`），替换占位的 `emit`。注意 `save` 的校验函数返回 `false` 时 Vue 只输出警告，事件仍会 emit。
2. 实现 `submit` 调用 `emit('save', draft.value)`，实现 `cancelEdit` 调用 `emit('cancel')`。
3. 从 `vue` 导入 `useAttrs`，把占位的 `const attrs = {}` 改成 `const attrs = useAttrs()`，确认未声明的事件监听 `onPing` 和普通属性 `data-from-parent` 都进入 `$attrs`。
4. 分别用空字符串和非空字符串测试“保存”：观察控制台 validator 警告、父组件原样记录的 save 事件原文，以及父组件显式业务判断后“已保存”和“已忽略空保存次数”的变化。

## 自检

- 页面加载后子组件输入框为 hello，父组件 save 事件原文和已保存都为“暂无”，已忽略空保存次数为 0，cancel 次数为 0。
- 点击“取消”后父组件 cancel 次数加 1。
- 清空输入框点击“保存”，控制台出现 save 校验警告，但事件仍会发出：父组件 save 事件原文显示 `""`，已保存仍为“暂无”，已忽略空保存次数变为 1。再点一次保存，save 事件原文显示 `"" / ""`，已忽略空保存次数变为 2。
- 输入新词（如 next）再点保存，save 事件原文新增 `"next"`，已保存显示 next，已忽略空保存次数不变。
- 父级传入的 `data-from-parent` 显示“父级透传”，未声明的 `@ping` 通过 `useAttrs` 取到 `onPing` 并显示“已收集”；页面有静态提示说明 ping 未声明、仅用于观察 `attrs.onPing`，子组件不会触发 ping，页面不显示 ping 日志区。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
