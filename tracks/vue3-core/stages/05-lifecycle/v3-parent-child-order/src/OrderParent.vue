<script>
import { onBeforeMount, onBeforeUnmount, onMounted } from 'vue'
import OrderChild from './OrderChild.vue'

export default {
  name: 'OrderParent',
  components: { OrderChild },
  props: { log: { type: Array, required: true } },
  setup(props) {
    // TODO: 注册 onBeforeMount、onMounted、onBeforeUnmount，
    // 分别向 props.log 追加 '父 beforeMount'、'父 mounted'、'父 beforeUnmount'。

    return {}
  },
}
</script>

<template>
  <div class="panel">
    <p class="hint">父组件</p>
    <OrderChild :log="log" />
  </div>
</template>
