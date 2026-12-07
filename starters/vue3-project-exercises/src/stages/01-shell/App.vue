<script setup>
/**
 * 阶段 01-shell · 应用外壳与入口
 *
 * 本文件职责：全局外壳：顶部导航、RouterView、ToastHost，以及 provide 的设置对象。
 * 本阶段目标：先理解项目怎样启动、导航从哪里来、全局设置怎样提供。
 * 关键知识点：createApp、Pinia 与 Router 的安装顺序、provide / inject、RouterLink / RouterView
 * 阅读顺序：src/main.js → src/stages/01-shell/App.vue → src/styles.css
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 * - [Vue 3 的 script setup 是什么](https://cordis.234.wiki/notes/35b0bb0f-5351-4830-bf05-35612b542606)
 * - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 *
 */

import { provide } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import ToastHost from '../07-feedback/ToastHost.vue'
import { useSettingsStore } from '../08-settings/settings.js'

const settings = useSettingsStore()

// provide / inject：App 把设置对象提供给整棵组件树。
// 子组件不需要逐层 props，就能读到全局设置。
provide('appSettings', settings)

/*
 * ────────────────────────────────────────────────────────────
 * 练习指导 · 阶段 01（应用外壳）
 * ────────────────────────────────────────────────────────────
 * 本文件练什么：根组件如何只做“布局 + 出口 + 全局依赖”，不承载业务。
 *
 * 输入：settings store（Pinia 单例）；输出：导航、<RouterView /> 出口、footer、<ToastHost />。
 * 本阶段不改业务代码，只做下面 3 个观察/小改动：
 *   1. 对照 ../09-router/index.js，说出 5 个导航项分别匹配哪个 name；
 *   2. 把 provide 的键名 'appSettings' 改成 'settings'，同时改
 *      ../02-workbench/ResponsePanel.vue 里的 inject；确认紧凑模式失效/恢复后改回。
 *      （这一步是为了让你看见 provide/inject 的“键”就是契约，不是魔法。）
 *   3. 把 footer 文案改一句，刷新后仍在（静态模板不涉及状态）。
 *
 * 验收：
 *   - / 与 /settings/general 都能渲染，且导航只出现一次（没有重复外壳）；
 *   - ResponsePanel 能读到 compact（阶段 08 打开紧凑模式后响应区变矮）；
 *   - 控制台没有 “injection "appSettings" not found” 警告。
 *
 * 常见错误：
 *   - 只改 provide 键名不改 inject：ResponsePanel 静默使用默认值 { compact: false }，
 *     不报错但功能失效；
 *   - 在 App.vue 里写请求逻辑，导致每个页面都跑一遍；
 *   - 忘记 <RouterView />，导航变了但内容不换；
 *   - <ToastHost /> 放到 <RouterView /> 里面，切页时 toast 被卸载。
 *
 * 参考版：starters/vue3-project/src/stages/01-shell/App.vue
 * ────────────────────────────────────────────────────────────
 */
</script>

<template>
  <header class="site-header">
    <div class="site-header-inner">
      <RouterLink class="brand" to="/">API 调试台</RouterLink>
      <nav class="nav" aria-label="主导航">
        <RouterLink to="/">工作台</RouterLink>
        <RouterLink to="/collections">集合</RouterLink>
        <RouterLink to="/history">历史</RouterLink>
        <RouterLink to="/environments">环境</RouterLink>
        <RouterLink to="/settings/general">设置</RouterLink>
      </nav>
    </div>
  </header>

  <main class="container">
    <RouterView />
  </main>

  <footer class="site-footer">
    纯前端练习项目。请求直接发往公开 API；数据只保存在当前浏览器的 localStorage。
  </footer>

  <ToastHost />
</template>
