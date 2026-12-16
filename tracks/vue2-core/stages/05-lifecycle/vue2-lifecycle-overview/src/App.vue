<script>
import LifecycleProbe from './LifecycleProbe.vue'

export default {
  name: 'App',
  components: { LifecycleProbe },
  data() {
    return {
      show: true,
      label: 'Vue 2',
      logs: []
    }
  },
  methods: {
    onLog(message) {
      this.logs.unshift(message)
    },
    updateLabel() {
      this.label = this.label === 'Vue 2' ? 'Vue 2 更新' : 'Vue 2'
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-5.1 · 生命周期</p>
      <h1>生命周期总览</h1>
      <p class="hint">探针组件在 8 个钩子里打点；切换显示和修改 label，看每个钩子何时触发。</p>
      <div class="row">
        <button @click="show = !show">{{ show ? '隐藏探针' : '显示探针' }}</button>
        <button @click="updateLabel">修改 label</button>
      </div>
      <LifecycleProbe v-if="show" :label="label" @log="onLog" />
      <ul>
        <li v-for="(log, index) in logs.slice(0, 12)" :key="index">{{ log }}</li>
      </ul>
    </section>
  </main>
</template>
