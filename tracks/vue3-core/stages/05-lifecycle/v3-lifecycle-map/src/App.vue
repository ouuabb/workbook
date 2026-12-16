<script>
import { ref } from 'vue'
import CompositionPanel from './CompositionPanel.vue'
import LegacyPanel from './LegacyPanel.vue'

export default {
  name: 'V3LifecycleMap',
  components: { CompositionPanel, LegacyPanel },
  setup() {
    const show = ref(false)
    const log = ref([])

    function toggle() {
      show.value = !show.value
    }

    return { show, log, toggle }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-5.1.5 · 组合式生命周期与选项式的对应</p>
      <h1>两种写法的生命周期对照</h1>
      <button @click="toggle">{{ show ? '卸载对照组件' : '挂载对照组件' }}</button>
      <template v-if="show">
        <CompositionPanel :log="log" />
        <LegacyPanel :log="log" />
      </template>
      <ul>
        <li v-for="(line, i) in log" :key="i">{{ line }}</li>
      </ul>
    </div>
  </div>
</template>
