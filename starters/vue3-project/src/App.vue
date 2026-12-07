<template>
  <div class="app-shell" :data-theme="theme">
    <header class="topbar">
      <div>
        <p class="eyebrow">VUE 3 / COMPREHENSIVE PRACTICE</p>
        <h1>学习工作台</h1>
      </div>

      <div class="topbar-actions">
        <ClockBadge />
        <ThemeToggle />
      </div>
    </header>

    <StudyBoard />

    <footer class="app-footer">
      <span>一个项目，练完 18 个 Vue 3 核心知识点。</span>
      <LegacyStatus />
    </footer>

    <ToastStack />
  </div>
</template>

<script setup>
import ClockBadge from './stages/04-lifecycle/ClockBadge.vue'
import LegacyStatus from './stages/01-shell/LegacyStatus.vue'
import StudyBoard from './app/StudyBoard.vue'
import ThemeToggle from './stages/01-shell/ThemeToggle.vue'
import ToastStack from './stages/08-communication/ToastStack.vue'
import { provideTheme } from './stages/01-shell/useTheme'

// 在根组件提供主题，所有后代都能 inject。
// 这里也演示了 script setup 与 provide/inject 的配合。
const { theme } = provideTheme()
</script>
