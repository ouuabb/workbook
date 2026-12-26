# 单文件组件与 Vite

对应线上知识卡：[VUE3R-10.2 单文件组件与 Vite](https://cordis.234.wiki/cards/5259403d-9f1a-44f8-85e7-dc93640c67fd)

## 目标

用 SFC 的 script setup 和 scoped 样式组织组件，并用 Vite 入口创建、安装插件、挂载应用，同时认识 `import.meta.env` 的 `VITE_` 前缀规则。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation sfc-vite
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/Badge.vue` 用 `defineProps` 声明 `label` 为 String，并在模板直接渲染 `label`；`script setup` 顶层绑定无需 return。
2. 在 `src/Badge.vue` 的 `<style scoped>` 写 `.badge` 基础样式（文字颜色 `#1d4ed8`、背景 `#eff6ff`，基础样式不含边框），并用 `:slotted(.slot-text)` 给父级插槽文字设置颜色 `#b45309`。
3. 在 `src/App.vue` 的 `<style scoped>` 写 `.title` 样式（字号 `26px`、颜色 `#111827`），用 `.child-box :deep(.badge)` 穿透给子组件内部 `.badge` 加 `1px solid #dc2626` 边框，用 `:global(.global-mark)` 设置全局文字背景 `#fef3c7`。
4. 在 `src/main.js` 定义插件，在 `install` 中把 `appName` 写入全局属性 `$appName`（值为 `Vue 3 背诵卡`），用 `app.use` 安装并挂载到 `#app`。
5. 观察页面底部的环境变量输出：练习目录下的 `.env` 中 `VITE_DEMO_NOTE` 有 `VITE_` 前缀，`HIDDEN_DEMO` 没有；只应展示前者的值。

## 自检

- 页面初始显示挂载提示；完成 TODO 4 后显示标题“单文件组件练习”和目标页面内容。
- 两处 Badge 分别显示“具名 Badge”和“穿透 Badge”以及各自的插槽文字；插槽文字颜色为 `#b45309`。
- 两处 Badge 的文字颜色为 `#1d4ed8`、背景为 `#eff6ff`；第一处 Badge 的 `.badge` 没有边框，第二处在 `.child-box` 下的 Badge 有 `1px solid #dc2626` 的边框。
- `.title` 使标题字号为 `26px`、颜色为 `#111827`；带 `global-mark` 的文字背景为 `#fef3c7`。
- 页面显示“插件注入的 $appName：Vue 3 背诵卡”。
- 页面显示 `VITE_DEMO_NOTE：来自 .env 的 VITE_ 值`，`HIDDEN_DEMO：undefined`。
- 本练习不提供 `vite.config.js`，运行器使用轨道级 Vite 配置；Vue 插件注册与 alias 配置由理解题 U4 通过概念问题覆盖，不按页面行为验收。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
