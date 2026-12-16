<script setup>
import { reactive } from 'vue'

const state = reactive({
  user: { profile: { name: 'Ada' } },
  settings: { theme: 'light' },
})

// TODO：完成两个函数，直接修改最里层属性
function rename() {
  // TODO：state.user.profile.name = 'Grace'
}

function toggleTheme() {
  // TODO：在 state.settings.theme 上切换 'light' / 'dark'
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.2.3 · 深层代理</p>
      <h1>reactive 的深层代理</h1>
      <p class="hint">
        <code>reactive</code> 默认深层代理，嵌套对象的属性读写也会被追踪。
      </p>
      <p class="value">
        name：<strong>{{ state.user.profile.name }}</strong>，theme：<strong>{{ state.settings.theme }}</strong>
      </p>
      <button type="button" @click="rename">改名</button>
      <button type="button" @click="toggleTheme">切换主题</button>
    </section>
  </main>
</template>
