<script setup>
import { reactive } from 'vue'

const settings = reactive({ fontSize: 14 })

function enlarge() {
  settings.fontSize += 2
}

// TODO：分别提供
// provide('settings', readonly(settings))
// provide('plainSettings', { fontSize: settings.fontSize })
</script>

<template>
  <div class="box">
    <p class="small">SettingsProvider（提供方）</p>
    <p class="value">提供方 fontSize：<strong>{{ settings.fontSize }}</strong></p>
    <div class="row">
      <button type="button" @click="enlarge">放大字号 +2</button>
    </div>
    <slot />
  </div>
</template>
