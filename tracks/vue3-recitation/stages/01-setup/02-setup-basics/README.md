# setup 函数

对应线上知识卡：[VUE3R-1.1 setup 已校对](https://cordis.234.wiki/cards/191b3291-e549-4312-a187-3ccba4c749c6)

## 目标

在普通 setup() 中读取 props、读取 context.attrs 和 context.slots、通过 context.expose 暴露成员、使用 context.emit 触发事件、返回模板成员，并观察 setup 里的 this 与 mounted 时机。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation setup-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/CounterChild.vue` 的 `setup(props, context)` 中用 `ref(props.start)` 创建 `count`。
2. 把 setup 里的 `this` 转成字符串记录到 `thisValue`，返回给模板显示。
3. 实现 `increment`：`count.value` 加 1，并调用 `context.emit('change', count.value)`。
4. 返回 `count`、`thisValue`、`increment`、`fromAttrs`、`hasSlot`、`mountedText`；父组件已经负责监听 `change` 并显示收到的值。
5. 从 `context.attrs` 读取父组件传入的 `data-from-parent`，保存到 `fromAttrs`。
6. 用 `context.slots` 判断父组件是否传入默认插槽，保存到 `hasSlot`。
7. 用 `onMounted` 在组件挂载后把 `mountedText` 改成“已完成挂载”。
8. 用 `context.expose` 暴露 `increment`（只公开 `increment`），让父组件的“通过 expose 调用 increment”按钮可以调用；expose 用于收窄父组件通过模板 ref 可见的成员，未 expose 时 setup 返回的成员默认可见。

## 自检

- 页面加载后子组件显示 count 为 1，mounted 状态为“等待挂载”后会变成“已完成挂载”。
- setup 里的 this 显示 undefined，attrs 透传属性显示“来自父组件的属性”。
- slots 默认插槽显示“已收到默认插槽”，页面显示父组件传入的插槽内容“来自父组件的插槽”。
- 点击“子组件 count +1”，子组件数字增加，父组件显示“收到 change：新值”。
- 点击“父组件 start +1”，父组件的 start 改变，子组件已有的 count 保持原值。
- 点击“通过 expose 调用 increment”，子组件数字增加，expose 调用区域显示调用成功；expose 只公开 increment，父组件通过模板 ref 读取的 count 为 undefined，未 expose 时按钮提示“尚未通过 expose 收窄可见成员（count 仍可见）”。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
