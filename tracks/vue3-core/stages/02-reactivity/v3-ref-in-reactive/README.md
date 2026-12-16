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
- 能说出 `state.seq` 实际还是不是 ref，以及为什么可以直接加 1。

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
