# hooks 的调用时机

对应线上知识卡：[VUE3-9.1.2 hooks 的调用时机](https://cordis.234.wiki/cards/37d13f47-d895-4e25-bee6-e84980ef2b41)

## 目标

把依赖组件实例的 `useTicker()` 放到 `<script setup>` 顶层调用，让内部的 `onUnmounted` 正确注册。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-composable-timing
```

只想换端口时加 `--port 5174`。

## 任务

1. 打开 `src/TickerPanel.vue`，观察 `useTicker()` 目前被放在 `onMounted` 里。
2. 把它移到 `<script setup>` 顶层，直接解构出 `ticks`。
3. 删除占位变量与不再需要的 `onMounted`，不要改 `src/useTicker.js`。
4. 打开浏览器控制台，切换“隐藏面板/显示面板”验证清理。

## 自检

- 初始显示 `ticks：0`，之后每秒加 `1`。
- 隐藏、显示面板时控制台不再出现 `onUnmounted is called when there is no active component instance` 之类的警告。
- 隐藏面板时控制台打印 `[useTicker] 已清理定时器`，重新显示后面板从 `0` 重新计数。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么把 `useTicker()` 放进 `onMounted` 后，定时器仍在走但清理没有注册？
- [U2] 为什么在 composable 内部使用生命周期钩子，要求调用时机在 setup 顶层同步？

## 你可以先看

- `src/TickerPanel.vue` 的 `TODO` 注释和 `src/useTicker.js`。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
