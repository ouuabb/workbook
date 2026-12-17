# ref 在 reactive 里自动解包

对应线上知识卡：[VUE3-2.1.5 ref 在 reactive 里自动解包](https://cordis.234.wiki/cards/c85f8dd8-2053-4cdf-a736-ee4b8d96daa7)

## 目标

把 ref 放进 `reactive` 对象的属性后，像普通属性一样读写，观察自动解包。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-ref-in-reactive
```

只想换端口时加 `--port 5174`。

## 任务

1. 把 `state` 里的 `seq` 改成 `ref(0)`。
2. 实现 `next`：直接用 `state.seq += 1`，不要写 `state.seq.value`。
3. 保持 `addItem` 不变，观察 `state.items` 的响应式更新。

## 自检

- 页面初始显示 `seq：0，items：0`。
- 点击“下一步”后 `seq` 增长，点击“加项”后 `items` 数量增长。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `state.seq` 实际上还是 `ref` 吗？为什么可以直接对它加 1？
- [U2] 为什么 `addItem` 里 `state.items.push('item')` 也能触发页面更新？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
