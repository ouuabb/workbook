# mixin 的合并规则

对应线上知识卡：[VUE2-9.2 mixin 的合并规则](https://cordis.234.wiki/cards/843b16a1-2744-49b1-a2ce-7fe9dd90c0ac)

## 目标

在 `src/mixins/loadingMixin.js` 与 `src/App.vue` 中补全生命周期钩子与同名方法的日志，观察 data、created、methods、watch 同名时的合并结果。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-mixin-merge-rules
```

## 任务

1. 在 `src/mixins/loadingMixin.js` 的 `created()` 中追加一条 `'mixin created'` 到 `this.logs`。
2. 在 `src/App.vue` 的 `created()` 中追加一条 `'component created'` 到 `this.logs`。
3. 在 `src/App.vue` 的 `reset()` 中追加一条 `'component reset'`，并把 `this.loading` 设为 `false`（不要调用 `this.$emit`，也不要手动追加 `'mixin reset'`）。若点击前 `loading` 为 `true`，置为 `false` 会触发 `mixin watch: false` 与 `component watch: false`，这是两个同名 watcher 都执行的正常结果。
4. 不要改 `loadingMixin` 的 `reset` 方法和两边的 `watch.loading`。

## 自检

- 页面初始 `source` 显示 `component`（组件 data 覆盖了 mixin 的同名键），日志顺序为：`mixin created`、`component created`。
- 点击“切换 loading”后，`loading` 变化，并追加两条日志：先是 `mixin watch: true`，再是 `component watch: true`（两个 watcher 都执行）。
- 点击“调用 reset”后，`loading` 变为 `false`，日志出现 `component reset`，不会出现 `mixin reset`（同名方法组件覆盖 mixin）；若点击前 `loading` 为 `true`，还会追加 `mixin watch: false`、`component watch: false`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 同名选项在 data、生命周期、methods、watch 四类中分别如何合并？
- [U2] 为什么调用 `reset` 只看到 `component reset`，而切换 `loading` 却能看到两条同名 watch 日志？

## 你可以先看

- `src/mixins/loadingMixin.js` 与 `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”“最小示例”和“边界与常见错误”部分。
