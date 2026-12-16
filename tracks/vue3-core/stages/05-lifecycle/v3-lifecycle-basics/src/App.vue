<script>
import { onBeforeMount, onMounted, onUnmounted, ref } from 'vue'
import Probe from './Probe.vue'

export default {
  name: 'V3LifecycleBasics',
  components: { Probe },
  setup() {
    const phase = ref('setup')
    const log = ref([])
    const show = ref(true)

    // TODO: 注册 onBeforeMount、onMounted、onUnmounted。
    // onBeforeMount 把 phase 改为 beforeMount；
    // onMounted 把 phase 改为 mounted 并向 log 追加 'App mounted'；
    // onUnmounted 向 log 追加 'App unmounted'。

    function toggle() {
      show.value = !show.value
    }

    return { phase, log, show, toggle }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-5.1.1 · 生命周期钩子是什么</p>
      <h1>观察生命周期时机</h1>
      <p class="value">当前阶段：{{ phase }}</p>
      <button @click="toggle">{{ show ? '销毁子组件' : '显示子组件' }}</button>
      <Probe v-if="show" :log="log" />
      <ul>
        <li v-for="(line, i) in log" :key="i">{{ line }}</li>
      </ul>
    </div>
  </div>
</template>
