<script>
import { ref } from 'vue'

export default {
  name: 'V3WatchStop',
  setup() {
    const count = ref(0)
    const log = ref('尚未建立 watch')
    const runs = ref(0)
    let stopWatch = null

    // TODO: 补全 startWatch / stopIt / restart / pauseWatch / resumeWatch。
    // startWatch 里 watch count，回调更新 log 与 runs，并把返回的停止句柄保存到 stopWatch；
    // pauseWatch 与 resumeWatch 分别调用它的 pause() 与 resume()。

    function startWatch() {
      // TODO
    }

    function stopIt() {
      // TODO
    }

    function restart() {
      // TODO
    }

    function pauseWatch() {
      // TODO
    }

    function resumeWatch() {
      // TODO
    }

    return { count, log, runs, startWatch, stopIt, restart, pauseWatch, resumeWatch }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-4.1.8 · watch 的 stop 与自动停止</p>
      <h1>停止与重建</h1>
      <p class="value">count：{{ count }}</p>
      <div class="controls">
        <button @click="count += 1">count + 1</button>
        <button @click="startWatch">开始监听</button>
        <button @click="pauseWatch">暂停监听</button>
        <button @click="resumeWatch">恢复监听</button>
        <button @click="stopIt">停止监听</button>
        <button @click="restart">重建</button>
      </div>
      <p class="hint">{{ log }}</p>
      <p class="meta">回调执行次数：{{ runs }}</p>
    </div>
  </div>
</template>
