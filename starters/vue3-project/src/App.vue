<script setup>
/**
 * src/App.vue —— 根组件
 *
 * 1. 本文件教什么
 *    单文件组件（SFC）由 template / script / style 三块组成；根组件只做三件事：
 *    搭页面骨架（AppShell）、给路由出口加过渡、向整棵子树提供共享的只读数据。
 * 2. 这些 API 的最小用法
 *    provide('appMeta', reactive({ name, version }))  // 祖先提供
 *    <RouterView v-slot="{ Component }"><component :is="Component" /></RouterView>
 * 3. 本文件在数据流里起什么作用
 *    它不持有业务数据；provide 出去的 appMeta 是「应用元信息」这类几乎不变的东西，
 *    真正的业务状态一律放 store（见 stores/）。
 * 4. 常见错误
 *    - provide 一个普通对象字面量：后代拿到的是快照，改了不会联动（要 provide reactive/ref）。
 *    - 把 RouterView 包在 Transition 里却忘了 mode="out-in"：新旧页面会短暂同屏。
 * 5. 相关文件
 *    ../index.html（挂载点 #app）、./main.js（createApp(App)）、./components/AppShell.vue（骨架）、
 *    ./components/ToastHost.vue（全局提示）、./router/index.js
 * 6. 阅读顺序
 *    先看 template 的三层结构（AppShell / Transition / RouterView），再看 provide 的写法。
 */
import { provide, reactive, watch } from 'vue'
import AppShell from '@/components/AppShell.vue'
import ToastHost from '@/components/ToastHost.vue'
import { useHistoryStore } from '@/stores/history'
import { useSettingsStore } from '@/stores/settings'

/**
 * @impl VUE3-10.2.1 这里实现了单文件组件的三块结构：<script setup> 负责逻辑，<template> 负责结构，
 * <style scoped> 只影响本组件。编译时 Vite 的 vue 插件把它们拼成一个组件对象，
 * 所以浏览器里不存在「一个 .vue 文件」，只有编译产物。
 */
/**
 * @impl VUE3-1.2.1 这里实现了 script setup 的核心约定：顶层声明（下面的 appMeta、provide 调用）
 * 自动暴露给模板，不需要写 setup() 函数、也不需要 return——模板里能直接用这些名字。
 */
/**
 * @impl VUE3-1.2.2 这里对比了 script setup 与普通 setup：两者能力等价，但 script setup 是编译期语法糖，
 * 不能写 export default（除了 defineOptions），也不能用 this；普通 setup 则要手写 return { ... }。
 * 本文件用 script setup 写法，components/ToastHost.vue 用普通 setup 写法，可以对照看。
 */
/**
 * @impl VUE3-7.4.1 这里实现了 provide/inject 的边界：只有当「后代需要、但中间层不关心」时才用 provide
 * （这里是从 App 到 AppShell 的应用元信息）；跨页面共享的业务状态必须放 store，
 * 否则谁提供了什么、谁改了它，都很难追。
 */
/**
 * @impl VUE3-7.4.2 这里实现了 provide 保持响应式的关键：提供的必须是 ref 或 reactive 对象本身。
 * 如果写成 provide('appMeta', { name: 'Vue 3 API 调试台' })，后代 inject 到的是普通对象，
 * 之后任何修改都不会触发后代重新渲染。这里用 reactive，所以以后改 version 会直接反映到侧边栏。
 */
const appMeta = reactive({
  name: 'Vue 3 API 调试台',
  version: '1.0.0',
  // 页面右上角的提示语，AppShell 直接读这个字段。
  tagline: '组合式 API · 真实 HTTP 请求',
})

provide('appMeta', appMeta)

// 跨 store 协调：settings.historyLimit 变化后，历史列表要立即按新上限截断。
// 这个 watch 放在根组件而不是 history store 里，是因为 Options Store 没有 setup 作用域；
// 也让“设置变化 → 历史清理”这条跨 store 数据流在当前文件里可见。
const settings = useSettingsStore()
const history = useHistoryStore()

watch(
  () => settings.historyLimit,
  (limit) => history.trim(limit),
)
</script>

<template>
  <AppShell>
    <!--
      用插槽形式的 RouterView 才能拿到当前路由组件本身，
      再包一层 Transition 做淡入淡出；mode="out-in" 保证旧页面先离场、新页面再进场。
    -->
    <RouterView v-slot="{ Component }">
      <Transition name="page" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
  </AppShell>

  <!-- 全局提示挂在骨架外面，不受页面切换影响，也不受路由器过渡影响 -->
  <ToastHost />
</template>

<style>
/* 页面切换过渡：只有根组件这类全局样式块才不加 scoped（因为要匹配过渡类名） */
.page-enter-active,
.page-leave-active {
  transition: opacity 0.16s ease;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
}
</style>
