<script>
import { ref } from 'vue'
import OrderParent from './OrderParent.vue'

export default {
  name: 'V3ParentChildOrder',
  components: { OrderParent },
  setup() {
    const show = ref(false)
    const log = ref([])

    function toggle() {
      log.value = []
      show.value = !show.value
    }

    return { show, log, toggle }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-5.1.6 · 父子组件挂载顺序</p>
      <h1>观察父子执行顺序</h1>
      <button @click="toggle">{{ show ? '卸载' : '挂载' }}</button>
      <OrderParent v-if="show" :log="log" />
      <ul>
        <li v-for="(line, i) in log" :key="i">{{ line }}</li>
      </ul>
    </div>
  </div>
</template>
