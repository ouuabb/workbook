# shallowRef 与 shallowReactive 的边界

对应线上知识卡：[VUE3-2.2.6 shallowRef 与 shallowReactive 的边界](https://cordis.234.wiki/cards/1232953e-e590-44dc-b7f1-2b4e17ded531)

## 目标

对比浅层响应式：`shallowRef` 只追踪 `.value` 替换（可用 `triggerRef` 手动通知），`shallowReactive` 只代理第一层。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-shallow-boundary
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `bumpViews`：先执行 `profile.value.views += 1`，再调用 `triggerRef(profile)` 手动触发更新。
2. 实现 `bumpTop`：让 `state.top` 加 1。
3. 实现 `bumpNested`：让 `state.nested.inner` 加 1，观察页面是否更新。

## 自检

- 点击“改 views 并 triggerRef”后 `views` 更新。
- 点击“顶层 +1”后 `top` 更新。
- 点击“嵌套 +1”后页面不更新，但脚本里的 `state.nested.inner` 数值确实变了。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `shallowRef` 和 `shallowReactive` 各自只追踪哪一层？
- [U2] 为什么 `bumpNested` 页面不更新，而 `bumpViews` 需要调用 `triggerRef(profile)`？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
