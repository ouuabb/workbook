# 验收单：store-to-refs-boundary

- 练习：`pinia/stages/04-state-getters-actions/09-store-to-refs-boundary`
- 知识卡：PINIA-4.3 storeToRefs 与响应式边界
- 验收版本：1

## 必过项

- [B1] 页面初始显示全部请求 2 条、过滤后 2 条，并列出两条 URL。
- [B2] 在输入框输入过滤词后，过滤后的列表立即按关键字更新。
- [B3] 过滤词为空时点击“新增请求”后，全部请求与过滤后的条数都同步增加。
- [B4] 点击“清空”后全部请求与过滤后列表都变为 0 条。
- [B5] 点击“清空过滤词”后输入框清空，过滤结果恢复为全部当前请求。
- [C1] 只在 `src/App.vue` 的 TODO 处改用 `storeToRefs(store)` 取出 entries、filters、filtered；三个 action 仍从 store 调用；不修改 `src/stores/history.js`。

## 理解题

- [U1] 为什么直接解构 `entries`、`filtered` 后，action 整体替换数组或 getter 重新计算时页面不更新？
  - 关键点：直接解构得到的只是初始的数组引用或 getter 值，没有建立到 store 的响应式连接；`entries` 被整体替换后旧引用不再对应新数组；getter 重算也不会更新旧快照；`storeToRefs` 返回的 ref 持续跟踪 store 的 state 与 getter。
- [U2] `filters` 是嵌套对象，为什么经 `storeToRefs` 取出后，修改 `filters.keyword` 仍能驱动过滤结果更新？
  - 关键点：`storeToRefs` 返回指向 store 中 filters 对象的 ref；模板自动解包 ref；改 keyword 改的是同一个响应式对象字段；filtered 依赖 filters.keyword 因此重新计算。

## 不检查

- 页面布局、配色、字体和列表样式。
- 本练习没有要求的额外 action、持久化或路由。
