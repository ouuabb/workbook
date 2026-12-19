# 验收单：vue2-watch-immediate

- 练习：`vue2-core/stages/03-computed-watch/20-vue2-watch-immediate`
- 知识卡：VUE2-3.9 watch 的 immediate 与初始化时序
- 验收版本：1

## 必过项

- [B1] 首次加载后 `events` 列表中 `watch：value=light，oldValue=undefined，$refs 就绪=false` 出现在 `created` 之前，`mounted：$refs 就绪=true` 排在最后。
- [B2] 首次 watch 日志中 `oldValue` 为 `undefined`、`$refs 就绪` 为 `false`；`mounted` 日志中 `$refs 就绪` 为 `true`。
- [B3] 点击“切换 store 主题”后 `configuredTheme` 与 `localTheme` 同步在 `light` / `dark` 间切换，`events` 新增一条日志，且旧值 `oldValue` 正确显示为切换前的值。

- [C1] 在 `src/App.vue` 中把 `configuredTheme` 的 watch 改为对象写法 `{ handler(value, oldValue) {...}, immediate: true }`，handler 里执行 `this.localTheme = value` 并往 `this.events` push `'watch：value=' + value + '，oldValue=' + oldValue + '，$refs 就绪=' + !!this.$refs.themeSelect`；不改 `created`/`mounted` 日志与 `data` 初值，不引入额外依赖。

## 理解题

- [U1] `immediate: true` 让 watcher 发生了什么变化？
  - 关键点：创建 watcher 时立即用初始值执行一次 handler，而不是等到依赖值第一次变化才触发；首次执行时没有旧值，`oldValue` 为 `undefined`；组件初始化即可同步初始状态（如 `localTheme`）。
- [U2] 为什么首次 watch 回调里 `this.$refs.themeSelect` 还没有就绪？
  - 关键点：`immediate` 的 watch 回调在组件初始化阶段（`created` 之前）执行；此时 DOM 尚未挂载，`$refs` 还没有被填充；只有挂载完成后（`mounted` 阶段）`$refs.themeSelect` 才指向真实元素。
- [U3] `watch` 日志排在 `created` 之前、`mounted` 排在最后，说明了 Vue 2 的什么初始化时序？
  - 关键点：Vue 2 在实例初始化阶段按 props/methods/data/computed/watch 的顺序完成选项初始化，`immediate` 的 watch 回调在此阶段立即执行，早于 `created` 钩子；随后挂载 DOM、填充 `$refs`，最后才调用 `mounted`。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的 `beforeCreate`、`beforeMount` 钩子日志、组件拆分或额外依赖。
