# ref 在 reactive 里自动解包

对应线上知识卡：[VUE3-2.1.5 ref 在 reactive 里自动解包](https://cordis.234.wiki/cards/c85f8dd8-2053-4cdf-a736-ee4b8d96daa7)

## 目标

观察 ref 作为 reactive 对象属性和数组元素时的区别，验证自动解包、普通值写入、新 ref 替换和解构快照。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-ref-in-reactive
```

只想换端口时加 `--port 5174`。

## 任务

1. 把 `state.seq` 初始化为外部定义的 `seq`，把 `state.boxed` 初始化为 `[boxed]`。
2. 实现 `next`：直接写 `state.seq += 1`。
3. 实现 `setPlain`：给 `state.seq` 赋普通值 `10`。
4. 实现 `replaceRef`：给 `state.seq` 赋一个新的 `ref(20)`。
5. 实现 `bumpBoxed`：通过 `state.boxed[0].value` 把数组元素里的 ref 加 1。

## 自检

按顺序操作，观察四行显示：

- 初始：`state.seq` 为 0，`seq.value` 为 0，`snapshot` 为 0，`boxed[0].value` 为 0。
- 点“下一步”：`state.seq` 和 `seq.value` 都变成 1，`snapshot` 仍为 0。
- 点“赋普通值 10”：`state.seq` 和 `seq.value` 都变成 10，`snapshot` 仍为 0。
- 点“换成新 ref(20)”：`state.seq` 变成 20，`seq.value` 保持 10，`snapshot` 仍为 0。
- 点“数组 ref 加 1”：`boxed[0].value` 变成 1。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `state.seq = 10` 后外部 `seq.value` 也变成 10，而 `state.seq = ref(20)` 后外部 `seq.value` 保持 10？
- [U2] 为什么 `state.boxed[0] += 1` 不能正确更新，必须通过 `state.boxed[0].value`？
- [U3] 为什么 `snapshot` 不会随着 `state.seq` 后续被替换而更新？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
