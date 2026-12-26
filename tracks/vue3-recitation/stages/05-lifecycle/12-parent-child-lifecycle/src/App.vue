<script setup>
import { ref } from 'vue'
import ParentBox from './ParentBox.vue'

const logs = ref([])
const showParent = ref(true)

function addLog(message) {
  logs.value.push(message)
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-5.2 · 父子生命周期顺序</p>
      <h1>父子组件的生命周期顺序</h1>
      <p class="hint">
        通过父子组件的日志，观察挂载、更新和卸载的顺序。
      </p>
      <div class="row">
        <button type="button" @click="showParent = !showParent">
          {{ showParent ? '隐藏父组件（卸载）' : '重新挂载父组件' }}
        </button>
      </div>
      <ParentBox v-if="showParent" @log="addLog" />
      <h2>父子生命周期日志</h2>
      <ul class="logs">
        <li v-for="(item, index) in logs" :key="index">{{ item }}</li>
      </ul>
    </section>
  </main>
</template>
