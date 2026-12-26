# 模板 ref

对应线上知识卡：[VUE3R-6.1 模板 ref](https://cordis.234.wiki/cards/d2c72bac-e429-42ea-84f1-17c7cd9b16bb)

## 目标

用模板 ref 获取 DOM 和组件实例，理解 v-for 收集、函数 ref、defineExpose、nextTick 前旧 DOM 的对比、onMounted、onUpdated 与 flush: 'post'。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation template-ref
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/App.vue` 用 `ref(null)` 声明 `nameInput`、`childRef`、`boxRef`，用 `ref([])` 声明 `v-for` 收集用的 `itemRefs`，与模板里的 `ref` 名称对应。
2. 实现 `focusInput`：调用 `nameInput.value.focus()` 聚焦输入框，并把 `focusLog` 写成“输入框已聚焦”。
3. 在 `src/TemplateChild.vue` 的 TODO 中在脚本顶层调用 `defineExpose` 暴露 `reset`；再实现 `callChild` 调用 `childRef.value.reset()`，把子组件计数归零，父组件日志由 `reset-done` 事件写入“子组件已重置”。
4. 实现 `readItems`：从 `itemRefs.value` 读取元素个数和文本，写入 `itemCount`、`itemText`。
5. 实现 `showBoxNow` 和 `hideBoxNow`：切换 `showBox` 后先同步读取 `boxRef.value` 写入 `beforeTickText`（不存在写 `'null'`，存在写其 `textContent`），再 `await nextTick()`；显示时读取新的 `boxRef.value.textContent` 写入 `boxText`，隐藏后把 `boxRef.value === null` 写入 `hiddenText`。
6. 实现 `setFnRef`：模板里用 `:ref="setFnRef"` 接收元素，元素挂载时把 `el.textContent` 写入 `fnRefText`，`el` 为 `null` 时写入“已卸载”；点击“切换函数 ref 元素”可观察挂载和卸载两个分支。
7. 实现 `onUpdated` 回调：DOM 更新后读取 `boxRef.value`，盒子存在时写入其文本，不存在时写入“盒子已隐藏”。
8. 实现 `onMounted` 回调：挂载完成后读取 `nameInput.value`，把它的 `tagName` 和 `value` 拼成“标签名：当前值”写入 `mountedText`。
9. 用 `watch` 监听 `showBox` 并设置 `{ flush: 'post' }`，在 DOM 更新后把盒子状态写入 `postText`：显示时写盒子文本，隐藏时写“盒子已隐藏”。

## 自检

- 页面加载后输入框显示小林，并带有“姓名”label；`onMounted 读到的输入框` 显示 `INPUT：小林`。点击“聚焦输入框”后输入框获得焦点，日志显示“输入框已聚焦”。
- 点击“调用子组件 reset”后子组件计数从 3 变为 0，父组件日志显示“子组件已重置”。
- 点击“读取列表 ref”后显示元素个数 3，文本包含 A、B、C。
- 点击“显示盒子”后 `nextTick 前读到的 boxRef` 显示 `null`，`boxText`、`onUpdated 读到的盒子文本` 和 `flush: 'post' 读到的盒子文本` 都显示“盒子已显示”。
- 点击“隐藏盒子”后 `nextTick 前读到的 boxRef` 仍显示旧文本“盒子已显示”，`hiddenText` 为 `true`，`onUpdated 读到的盒子文本` 和 `flush: 'post' 读到的盒子文本` 都显示“盒子已隐藏”。
- 页面下方“函数 ref 文本”显示“函数 ref 目标元素”；点击“切换函数 ref 元素”隐藏后显示“已卸载”，再次点击恢复为“函数 ref 目标元素”。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
