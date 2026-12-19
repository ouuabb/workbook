<script>
import { ref } from 'vue'

export default {
  name: 'SetupThisExercise',
  emits: ['change'],
  setup(props, { emit }) {
    const thisType = typeof this

    // TODO：改用 emit 与 ref 完成计数
    // 1. 用 ref(0) 创建 count
    // 2. 实现 add：count.value += 1，并调用 emit('change', count.value)
    // 3. 返回 thisType、count、add，删掉下面的占位

    return { thisType, count: 0, add: undefined }
  },
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-1.1.3 · setup 里的 this</p>
      <h1>setup 里的 this 为什么是 undefined</h1>
      <p class="hint">
        <code>setup</code> 以普通函数方式调用，组件实例还没建立；事件要用第二个参数里的 <code>emit</code>。
      </p>
      <p class="value">typeof this：<strong>{{ thisType }}</strong></p>
      <p class="value">count：<strong>{{ count }}</strong></p>
      <button type="button" :disabled="typeof add !== 'function'" @click="add">加 1</button>
    </section>
  </main>
</template>
