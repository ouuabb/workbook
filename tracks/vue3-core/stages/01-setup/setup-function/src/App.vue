<script>
  import {ref} from 'vue'
export default {
  name: 'SetupFunctionExercise',
  setup() {
    // TODO：完成本练习
    // 1. 从 'vue' 引入 ref，在 setup 中创建 count，初始为 0
    
    // 2. 实现 increment，每次让 count 加 1
    // 3. 返回 count 和 increment；然后删掉下面的占位返回
    return {
      count: '待实现',
      increment: undefined,
    }
  },
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-1.1.1 · setup</p>
      <h1>setup 函数</h1>
      <p class="hint">
        在 <code>setup()</code> 中准备状态和方法，再把模板要用的成员返回出去。
      </p>
      <p class="value">count：<strong>{{ count }}</strong></p>
      <button type="button" :disabled="typeof increment !== 'function'" @click="increment">
        加 1
      </button>
    </section>
  </main>
</template>
