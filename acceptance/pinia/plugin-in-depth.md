# 验收单：plugin-in-depth

- 练习：`pinia/stages/06-plugins-cross-store/14-plugin-in-depth`
- 知识卡：PINIA-6.2 Pinia 插件详解
- 验收版本：1

## 必过项

- [B1] 本地存储中无对应键时首次打开页面显示 count：0，存储显示（空）。
- [B2] 点击“+1”后 `localStorage` 的 `pinia-lab:persist-counter` 中出现包含当前 count 的 JSON，点击“读取存储内容”能看到该内容。
- [B3] 刷新页面后 count 保持刷新前的值。
- [B4] 点击“清空本地存储并刷新”后页面回到初始 count：0。
- [C1] 只在 `src/plugins/persist.js` 的 TODO 处实现：键名为 `pinia-lab:${store.$id}`；store 创建时读取 `localStorage`，在 try/catch 中用 `$patch` 恢复，损坏数据忽略；用 `$subscribe(..., { detached: true })` 将 state 以 JSON 写回；保持 `src/main.js` 中插件注册在任何 store 使用之前，不修改 store 与 `src/App.vue`。

## 理解题

- [U1] 为什么持久化写回的 `$subscribe` 要加 `{ detached: true }`？
  - 关键点：插件注册的订阅不对应某个组件的生命周期；不加 detached 时订阅会跟随使用该 store 的组件卸载而被移除；detached 让订阅在应用/store 生命周期内持续存在。
- [U2] 为什么恢复逻辑放在插件里、在 store 创建时读取并用 `$patch` 写入，还要对 `JSON.parse` 做 try/catch？
  - 关键点：Pinia 插件会在每个 store 创建时执行一次，时机在组件真正使用 store 之前；`$patch` 把持久化字段合并回已初始化的 state；本地存储内容可能损坏，异常不能中断 store 创建，损坏时忽略即可。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 本练习没有要求的版本迁移、过期策略或额外 store。
