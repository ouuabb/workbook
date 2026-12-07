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
import ClockBadge from './components/ClockBadge.vue'
import LegacyStatus from './components/LegacyStatus.vue'
import StudyBoard from './components/StudyBoard.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import ToastStack from './components/ToastStack.vue'
import { provideTheme } from './composables/useTheme'

// 在根组件提供主题，所有后代都能 inject。
// 这里也演示了 script setup 与 provide/inject 的配合。
const { theme } = provideTheme()
</script>
