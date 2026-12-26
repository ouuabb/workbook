# 验收单：builtin-components

- 练习：`vue3-recitation/stages/11-builtins/22-builtin-components`
- 知识卡：VUE3R-11.1 内置组件
- 验收版本：1

## 必过项

- [B1] TODO 1 完成：两个 Teleport 分别以 CSS 选择器 `#teleport-target` 和真实 DOM 目标 `realTeleportTarget` 作为 `to`，都绑定 `:disabled="teleportDisabled"`；启用时目标容器按挂载顺序显示两层内容，禁用时两层回到 `#app` 内原位置；页面不使用 `.modal` 全屏遮罩，初始所有按钮可点击。点击“共享计数 +1”时两层文本中的共享计数同步更新，且 `.teleport-note` 保持 App 的 scoped 样式（颜色 `#b45309`）。
- [B2] TODO 2 完成：`<Suspense>` 包住异步区域，默认插槽只有一个直接子节点（`<div class="stack">`，内含 `AsyncGreeting` 与 `defineAsyncComponent` 注册的 `AsyncBanner`），`#fallback` 放“加载中...”且只有一个直接子节点；切换显示后先看到 fallback，约 800 毫秒后同时显示“异步内容已加载”和“defineAsyncComponent 内容已加载”；隐藏再显示重新出现 fallback。
- [B3] TODO 3 完成：`KeepAlive` 包住动态组件（直接子节点为 `<component :is="current">` 组件实例），绑定规则对象并以 `ruleKey` 重置规则缓存；默认 include 数组只缓存 CacheA，CacheB 切走再回来计数重置；include 字符串和 include 正则规则都缓存 A、B；exclude 优先规则下 CacheB 不缓存、CacheA 缓存；max 2 规则下按 LRU 淘汰，按 README 顺序操作可观察到 CacheB 计数归零而 CacheC 计数保留。
- [B4] CacheA、CacheB 的 TODO 4 实际写入生命周期钩子（不是预置代码）：导入并注册 `onActivated`、`onDeactivated`、`onUnmounted`；运行日志出现 CacheA activated、CacheA deactivated、CacheB unmounted，并在 include 规则下缓存 B 后出现 CacheB activated/deactivated。
- [C1] 只修改 `src/App.vue` 模板的 TODO 1–3 和 `src/CacheA.vue`、`src/CacheB.vue` 的 TODO 4；保留脚本规则逻辑、入口、`AsyncGreeting`、`AsyncBanner`、`CacheC` 和样式，不引入额外依赖。
- [C2] 页面初始可渲染且不抛错；初始不显示异步组件。

## 理解题

- [U1] Teleport 会改变组件的逻辑父子关系、数据流或样式作用域吗？`to` 支持什么目标、目标何时必须存在？多个 Teleport 指向同一目标时顺序怎样？disabled 为 true 时呢？
  - 关键点：不改逻辑父子关系、数据流和样式作用域；`to` 接受 CSS 选择器或真实 DOM 元素，目标在挂载时必须已经存在；多个 Teleport 指向同一目标按挂载顺序追加，`disabled` 为 true 时留在原位置。
- [U2] Suspense 的 default 和 fallback 插槽各接受几个直接子节点？它等待哪些异步依赖、支持 `defineAsyncComponent` 吗？它处于什么阶段？异步错误由谁捕获？
  - 关键点：default 与 fallback 插槽各只接受一个直接子节点；默认插槽中异步 setup 组件或 `defineAsyncComponent` 创建的异步组件解析完成前显示 fallback，完成后显示默认内容；Suspense 目前属于实验性功能；异步错误由父组件的 `errorCaptured` 或 `onErrorCaptured` 捕获。
- [U3] KeepAlive 的直接子节点有什么要求？include/exclude 支持哪些形式、按什么匹配？同时出现谁优先？max 怎样淘汰？移走、重新显示、真正销毁、首次挂载以及后代组件分别触发什么钩子？
  - 关键点：直接子节点须解析为组件实例；include 和 exclude 支持逗号分隔字符串、正则或数组，按组件 name 匹配；同时出现时 exclude 优先；max 限制缓存数量，超出时淘汰最久未使用的实例；缓存移走触发 `onDeactivated`，重新显示触发 `onActivated`，`onUnmounted` 只在真正销毁时触发；首次挂载也触发 `onActivated`，后代组件同样收到。

## 理解题范围说明

- 以下边界仅由理解题覆盖，不列入必过项：`to` 目标在挂载时必须已经存在；Suspense 的 fallback 插槽也只接受一个直接子节点；Suspense 目前属于实验性功能；异步错误由父组件的 `errorCaptured` 或 `onErrorCaptured` 捕获；KeepAlive 的直接子节点须解析为组件实例（页面模板用动态组件满足）。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
