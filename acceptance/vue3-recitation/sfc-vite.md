# 验收单：sfc-vite

- 练习：`vue3-recitation/stages/10-template/21-sfc-vite`
- 知识卡：VUE3R-10.2 单文件组件与 Vite
- 验收版本：1

## 必过项

- [B1] `Badge.vue` 用 `defineProps` 声明 `label` 为 String，并在模板直接使用 `label`；`script setup` 顶层绑定无需 return；页面两处 Badge 实际显示“具名 Badge”和“穿透 Badge”。
- [B2] 实际渲染样式符合指定色值：两处 Badge 文字颜色为 `#1d4ed8`、背景为 `#eff6ff`，插槽文字颜色为 `#b45309`；`.title` 字号为 `26px`、颜色为 `#111827`；`global-mark` 背景为 `#fef3c7`；第一处 Badge 的 `.badge` 没有边框，第二处 `.child-box` 下的 Badge 有 `1px solid #dc2626` 边框。仅写选择器字符串或空规则不符合。
- [B3] `App.vue` 和 `Badge.vue` 都包含非空 template、script setup 和 style scoped；`Badge.vue` 通过 defineProps 声明 label 并渲染 label 与 slot，`App.vue` 导入 Badge 并传入两个不同 label 和两段 slot-text；页面结构与源文件可观察对应。
- [B4] `main.js` 用 `createApp(App)` 创建应用，定义含 `install(app)` 的插件并通过 `app.use` 安装，最后 `mount('#app')`；页面显示 `$appName` 为“Vue 3 背诵卡”。
- [B5] 页面显示 `VITE_DEMO_NOTE` 为“来自 .env 的 VITE_ 值”，`HIDDEN_DEMO` 为 `undefined`；练习目录下的 `.env` 中两项均存在且仅 VITE_ 前缀项暴露。
- [C1] 只修改 `src/Badge.vue` 的 TODO 1/1b/2、`src/App.vue` 的 TODO 3、`src/main.js` 的 TODO 4；保留模板结构、入口、`.env` 和样式其他部分，不引入额外依赖。
- [C2] 初始页面可渲染且不抛错；未完成 TODO 时显示 index.html 的挂载提示。
- 说明：本练习不提供 `vite.config.js`，运行器使用轨道级 Vite 配置；Vue 插件注册与 alias 配置由理解题 U4 通过概念问题覆盖，不按页面行为验收。

## 理解题

- [U1] style scoped 怎样限定样式？为什么它仍可能影响全局？`:deep()`、`:slotted()`、`:global()` 分别解决什么？
  - 关键点：编译器给元素加唯一属性并改写选择器，把样式限定在当前组件；样式仍进入全局样式表且不提高优先级。`:deep()` 让父组件 scoped 样式穿透到子组件内部，`:slotted()` 让子组件 scoped 样式命中父级传入的插槽内容，`:global()` 声明全局样式。
- [U2] 子组件根元素和插槽内容分别带谁的作用域？子组件的 scoped 样式怎样命中插槽内容？
  - 关键点：子组件根元素会带父组件作用域，插槽内容在父组件作用域编译并带父组件的 scope 属性；子组件 scoped 样式默认不命中插槽内容，需要用 `:slotted()`。
- [U3] Vite 入口由哪两部分组成？`main.js` 创建、安装插件、挂载应用的顺序是什么？
  - 关键点：入口由 index.html 的挂载点和 main.js 组成，index.html 用 `type="module"` 引入入口脚本，挂载点 id 与 `mount("#app")` 一致；`createApp(App)` 创建应用，按依赖顺序 `app.use` 安装插件，再 `mount("#app")` 挂载根组件。
- [U4] `vite.config.js` 中 Vue 插件和 alias 配置分别解决什么问题？为什么只有 `VITE_` 前缀的环境变量会暴露给客户端代码？
  - 关键点：Vue 插件让 Vite 能编译 `.vue` 单文件组件；alias 把导入路径映射为配置的路径或包，避免冗长相对路径。Vite 只把以 `VITE_` 开头的客户端环境变量通过 `import.meta.env` 暴露，防止服务端敏感配置被打进客户端产物。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
