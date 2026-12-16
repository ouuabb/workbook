<script>
import { onMounted, onUnmounted, ref } from 'vue'

export default {
  name: 'LifecycleProbe',
  props: { log: { type: Array, required: true } },
  setup(props) {
    const label = ref('子组件运行中')

    // TODO: onMounted 向 props.log 追加 'Probe mounted'；
    // onUnmounted 向 props.log 追加 'Probe unmounted'。

    return { label }
  },
}
</script>

<template>
  <div class="panel">
    <p class="hint">{{ label }}</p>
  </div>
</template>
