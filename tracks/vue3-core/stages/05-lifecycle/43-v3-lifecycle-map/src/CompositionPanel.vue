<script>
import { onBeforeUnmount, onMounted } from 'vue'

export default {
  name: 'CompositionPanel',
  props: { log: { type: Array, required: true } },
  setup(props) {
    // TODO: setup 顶部追加 'setup：等价于 created'；
    // onMounted 追加 '组合式 onMounted ↔ mounted'；
    // onBeforeUnmount 追加 '组合式 onBeforeUnmount ↔ beforeDestroy'。

    return {}
  },
}
</script>

<template>
  <div class="panel">
    <p class="hint">组合式组件运行中</p>
  </div>
</template>
