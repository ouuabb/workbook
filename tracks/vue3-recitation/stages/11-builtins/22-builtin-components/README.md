# 内置组件

对应线上知识卡：[VUE3R-11.1 内置组件](https://cordis.234.wiki/cards/70763c59-6a35-4ed3-9f6d-ef156243a740)

## 目标

用 Teleport、Suspense、KeepAlive 观察跨树渲染、异步回退和组件缓存，并验证 include/exclude、max 与生命周期钩子。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation builtin-components
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/App.vue` 的 TODO 1 用两个 `Teleport` 分别把两层 `.panel-card` 传送到 `#teleport-target`：第一层用 CSS 选择器目标，第二层用真实 DOM 目标 `realTeleportTarget`，都绑定 `:disabled="teleportDisabled"`。用按钮切换 disabled，观察目标容器内顺序与回退位置，并点击“共享计数 +1”观察两层文本与 `.teleport-note` 样式。
2. 在 TODO 2 用 `<Suspense>` 包住已用 `<div class="stack">` 包好的异步区域（`AsyncGreeting` 与 `defineAsyncComponent` 注册的 `AsyncBanner`），并在 `<template #fallback>` 放“加载中...”；用按钮切换显示，观察 fallback 与异步内容。
3. 在 TODO 3 用 `<KeepAlive>` 包住动态组件，绑定 `:include` 等规则对象 `keepAliveRule`，并以 `ruleKey` 作为 key 在切换规则时重置缓存。`KeepAlive` 的直接子节点必须解析为组件实例，这里保持使用 `<component :is="current">`。用规则按钮和显示 CacheA/CacheB/CacheC 按钮验证：默认 include 数组、include 字符串、include 正则、exclude 优先、max 2 的 LRU 淘汰。
4. 在 `src/CacheA.vue` 和 `src/CacheB.vue` 的 TODO 4 自行导入并注册 `onActivated`、`onDeactivated`、`onUnmounted`，分别用 `emit('log', ...)` 输出组件名加 `activated`、`deactivated`、`unmounted`；观察首次激活、切走、重新显示和真正销毁时的日志。

## 自检

- 页面初始可渲染且没有全屏遮罩，所有按钮都可点击；`#teleport-target` 位于页面底部。
- 启用 Teleport 时，`#teleport-target` 内依次出现“Teleport 弹层 1（CSS 选择器目标）”“Teleport 弹层 2（真实 DOM 目标）”，`#app` 内不再直接渲染这两层；点击“禁用 Teleport”后两层回到 `#app` 内原位置，`#teleport-target` 为空。
- 无论 Teleport 启用还是禁用，点击“共享计数 +1”都会同时更新两层文本中的共享计数，说明逻辑父子关系与数据流没有随 DOM 移动而改变；两层里的 `.teleport-note` 仍保持 App 的 scoped 样式（颜色 `#b45309`）。
- 页面初始不显示异步内容；点击“显示异步组件”后先出现“加载中...”，约 800 毫秒后同时显示“异步内容已加载”和“defineAsyncComponent 内容已加载”；隐藏再显示会重新出现 fallback。默认插槽用一个 `<div>` 作为唯一直接子节点，fallback 也只有“加载中...”一个直接子节点。
- 默认 include 数组规则下：给 CacheA 加到 2，切到 CacheB 再加到 1，切回 CacheA 时计数仍为 2，再切到 CacheB 时计数回到 0。
- 切到 include 字符串或 include 正则规则：CacheA 和 CacheB 各自在切走再切回时都保留计数。
- 切到 exclude 优先规则：CacheB 切走再切回计数重置为 0，CacheA 计数保留。
- 切到 max 2 规则后依次操作：CacheA +1，切 CacheB +1，切回 CacheA，切 CacheC +1，再切 CacheB。此时 CacheB 计数为 0（已被淘汰后重新创建），再切回 CacheC 时计数仍为 1；CacheA 也已因超出上限被淘汰。
- 日志中首次显示 CacheA 出现“CacheA activated”；从 A 切到 B 出现“CacheA deactivated”；默认规则下 B 未被缓存，出现“CacheB unmounted”；之后在 include 字符串/正则规则下切到 B 再切走再回来，出现“CacheB activated”和“CacheB deactivated”。

## 边界与理解题范围

- 页面演示的边界：Teleport 不改变逻辑父子关系、数据流和样式作用域（通过共享计数和 scoped 样式观察）；Suspense 默认插槽用单个 `<div>` 包住 `AsyncGreeting` 与 `defineAsyncComponent` 异步组件，二者解析完成后一起显示。
- 仅由理解题覆盖、不按页面行为验收的边界：`to` 目标在挂载时必须已经存在；Suspense 的 fallback 插槽也只接受一个直接子节点；Suspense 目前属于实验特性；异步错误由父组件的 `errorCaptured` 或 `onErrorCaptured` 捕获；KeepAlive 的直接子节点需解析为组件实例（页面模板用动态组件满足这一要求）。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
