<script setup>
import { ref } from 'vue'
import FieldBox from './components/FieldBox.vue'

const fieldRef = ref(null)

function focusField() {
  // TODO：调用 fieldRef.value 暴露的 focus()
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-6.1.3 · 组件实例 ref</p>
      <h1>用 ref 调用子组件方法</h1>
      <p class="hint">
        当 <code>ref</code> 写在组件标签上，拿到的是组件实例；子组件要用
        <code>defineExpose</code> 声明哪些方法可被父组件调用。
      </p>
      <FieldBox ref="fieldRef" />
      <div class="row">
        <button type="button" @click="focusField">让子组件输入框聚焦</button>
      </div>
      <p class="small">提示：子组件尚未 expose 时，父组件调用不会生效。</p>
    </section>
  </main>
</template>
