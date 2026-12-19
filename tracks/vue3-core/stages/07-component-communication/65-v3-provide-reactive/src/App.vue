<script setup>
import SettingsProvider from './components/SettingsProvider.vue'
import SettingsPanel from './components/SettingsPanel.vue'
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.4.2 · provide 响应式</p>
      <h1>提供 reactive，后代才会跟着更新</h1>
      <p class="hint">
        注入普通对象拿到的是快照；注入 reactive 对象并保持读取字段，后代才能持续响应。
      </p>
      <SettingsProvider>
        <SettingsPanel />
      </SettingsProvider>
    </section>
  </main>
</template>
