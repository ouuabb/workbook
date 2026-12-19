# 验收单：vue2-computed-side-effects

- 练习：`vue2-core/stages/03-computed-watch/16-vue2-computed-side-effects`
- 知识卡：VUE2-3.5 computed 的依赖边界与副作用
- 验收版本：1

## 必过项

- [B1] 初始 URL 解析结果为 `/users/42/posts/{{missing}}`（`userId` 已替换，`missing` 因无对应变量保留原样），`hasUnresolvedVariable` 显示 `true`，日志显示“（暂无）”。
- [B2] 把 `userId` 输入框改成 `99` 后解析结果变为 `/users/99/posts/{{missing}}`，日志出现“预览已变化：/users/99/posts/{{missing}}”；把 URL 改成不含未解析变量时 `hasUnresolvedVariable` 变为 `false`。
- [B3] 点击“清空 / 恢复环境名”时 `environmentLabel` 在“测试”与“未选择环境”之间切换：清空后显示“未选择环境”，再点恢复“测试”。

- [C1] 在 `src/App.vue` 中 `parsedUrl` 只读取 `rawUrl` 与 `environment.variables`，用正则 `/\{\{(\w+)\}\}/g` 替换、找不到变量时保留原样；`hasUnresolvedVariable` 基于 `parsedUrl` 判断是否仍含 `/\{\{\w+\}\}/`；`environmentLabel` 返回 `this.environment.name || '未选择环境'`；日志写入只放在 `watch.parsedUrl` 中，不改 `data` 初值，不引入额外依赖。

## 理解题

- [U1] 为什么“预览已变化”的日志要写在 `watch` 的 `parsedUrl` 里，而不能直接写在 `parsedUrl` 的 `computed` 函数体内？
  - 关键点：`computed` 应只做纯计算，可能因缓存/多次求值而执行；在其中修改 `log` 会产生副作用、触发额外更新甚至循环；`watch` 在依赖值真正变化后执行一次，适合记录日志这类副作用。
- [U2] `parsedUrl` 的依赖边界是什么？修改 `environment.name` 会不会让 `parsedUrl` 重新计算？
  - 关键点：`parsedUrl` 只读取 `rawUrl` 与 `environment.variables`（及其中的 `userId`）；它不读取 `environment.name`，所以改环境名不会使 `parsedUrl` 的缓存失效；修改 `variables.userId` 或 `rawUrl` 才会触发重算。
- [U3] 为什么正则替换时找不到变量要保留 `{{missing}}` 原样，而不是替换成空字符串？
  - 关键点：替换函数先检查 `variables` 是否存在对应键，不存在就返回原匹配文本；保留未解析标记便于 `hasUnresolvedVariable` 检测并提示用户；静默替换为空会丢失信息、掩盖配置缺失。
- [U4] `watch.parsedUrl(value)` 监听的是 `parsedUrl` 而不是 `rawUrl`，有什么好处？
  - 关键点：`parsedUrl` 是最终解析结果，任何影响它的依赖（`rawUrl`、`variables`）变化都会让它更新并触发 watch；直接监听 `parsedUrl` 能拿到实际新预览值；无关变化（如环境名切换）不会误记日志。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的 URL 编码、嵌套变量、多个环境管理或额外依赖。
