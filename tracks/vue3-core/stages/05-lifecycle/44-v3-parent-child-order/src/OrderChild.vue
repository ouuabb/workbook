<script>
import { onBeforeMount, onBeforeUnmount, onMounted, onUnmounted } from 'vue'

export default {
  name: 'OrderChild',
  props: { log: { type: Array, required: true } },
  setup(props) {
    // TODO: 注册 onBeforeMount、onMounted、onBeforeUnmount、onUnmounted，
    // 分别向 props.log 追加 '子 beforeMount'、'子 mounted'、'子 beforeUnmount'、'子 unmounted'。

    return {}
  },
}
</script>

<template>
  <p class="hint">子组件</p>
</template>
