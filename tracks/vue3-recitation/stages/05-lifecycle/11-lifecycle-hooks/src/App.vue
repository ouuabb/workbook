<script setup>
import { onBeforeMount, onErrorCaptured, onMounted, ref } from 'vue'
import ErrorChild from './ErrorChild.vue'
import LifeChild from './LifeChild.vue'

const logs = ref([])
const text = ref('初始文本')
const showChild = ref(true)
const showKept = ref(false)

function addLog(message) {
  logs.value.push(message)
}

onBeforeMount(() => addLog('父 beforeMount'))
onMounted(() => addLog('父 mounted'))

onErrorCaptured((err, instance, info) => {
  addLog(`捕获错误：${err.message} / ${info}`)
  return false
})
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-5.1 · 生命周期</p>
      <h1>生命周期</h1>
      <p class="hint">
        挂载、更新、卸载钩子按顺序触发；onMounted 之后可以读取 DOM。
      </p>
      <p class="value">父组件文本：<strong>{{ text }}</strong></p>
      <div class="row">
        <button type="button" @click="text += '!'">改文本</button>
        <button type="button" @click="showChild = !showChild">
          {{ showChild ? '卸载子组件' : '重新挂载子组件' }}
        </button>
      </div>
      <LifeChild v-if="showChild" :text="text" @log="addLog" />
      <h2>KeepAlive 缓存子组件</h2>
      <div class="row">
        <button type="button" @click="showKept = !showKept">
          {{ showKept ? '移出缓存子组件' : '显示缓存子组件' }}
        </button>
      </div>
      <KeepAlive>
        <LifeChild v-if="showKept" text="缓存文本" @log="addLog" />
      </KeepAlive>
      <h2>错误捕获</h2>
      <div class="row">
        <ErrorChild />
      </div>
      <h2>生命周期日志</h2>
      <ul class="logs">
        <li v-for="(item, index) in logs" :key="index">{{ item }}</li>
      </ul>
    </section>
  </main>
</template>
