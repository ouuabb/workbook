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
import { provide, reactive } from 'vue'
import AppShell from '@/components/AppShell.vue'
import ToastHost from '@/components/ToastHost.vue'

// ---------------------------------------------------------------------------
// 本文件保留实现的知识卡（对照参考版阅读）
// @card VUE3-10.2.1 — 单文件组件由 script / template / style 三块组成，Vite 的 vue 插件在编译时拼成一个组件对象
// @card VUE3-1.2.1 — script setup 的顶层声明自动暴露给模板，不需要写 setup() 也不需要 return
// @card VUE3-1.2.2 — script setup 是编译期语法糖：不能写 export default（除 defineOptions）、没有 this；普通 setup 则要手写 return
// [专项卡] 先读专项卡 VUE3-11.2.3、VUE3-12.6.3。
// ---------------------------------------------------------------------------

// TODO [阶段 8 · 组件通信] @todo VUE3-7.4.1
// 目标：用 provide 向下提供「应用元信息」，让深层组件 AppShell 不必逐层 props 传递
// 输入：provide 的 key 与值；后代用 inject('appMeta', 默认值) 读取
// 输出：AppShell 侧栏底部能显示 appMeta.name / appMeta.version
// 验收：改这里的 version 后侧栏底部版本号跟着变；刷新页面仍显示
// 提示：只有「后代需要、中间层不关心」的数据才用 provide；业务状态一律放 store
//
// TODO [阶段 8 · 组件通信] @todo VUE3-7.4.2
// 目标：provide 时传入 reactive/ref 本身，保证后代拿到的仍是一个响应式对象
// 输入：reactive({ name, version, tagline })
// 输出：后代 inject 到的就是同一个代理对象，修改会触发重新渲染
// 验收：把 appMeta.version 改成 '1.1.0'，侧栏版本号立即更新；改成普通对象字面量则不更新
// 提示：provide('appMeta', { ... }) 给出的是快照，后代不会再跟着变
const appMeta = reactive({
  name: 'Vue 3 API 调试台',
  version: '1.0.0',
  // 页面右上角的提示语，AppShell 直接读这个字段。
  tagline: '组合式 API · 真实 HTTP 请求',
})

// 占位实现：还没有 provide，AppShell 会退回 inject 的默认值（页面照常显示）。
void appMeta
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
