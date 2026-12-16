<script setup>
import { inject } from 'vue'

// TODO：分别 inject('settings') 与 inject('plainSettings')，并提供 fallback
const settings = { fontSize: 0 }
const plainSettings = { fontSize: 0 }

// TODO：再写一份解构读取的对照，例如
// const { fontSize: destructured } = inject('settings', { fontSize: 0 })
const destructured = 0

function tryWrite() {
  // TODO：尝试修改 settings.fontSize，观察只读警告
}
</script>

<template>
  <div class="box">
    <p class="small">SettingsPanel（后代）</p>
    <p>直接读取 settings.fontSize：<strong>{{ settings.fontSize }}</strong></p>
    <p>普通对象 plainSettings.fontSize：{{ plainSettings.fontSize }}</p>
    <p>解构后读取 fontSize：{{ destructured }}</p>
    <div class="row">
      <button type="button" @click="tryWrite">尝试写入 settings.fontSize</button>
    </div>
  </div>
</template>
