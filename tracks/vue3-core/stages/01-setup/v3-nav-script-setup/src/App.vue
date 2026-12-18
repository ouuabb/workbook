<script setup>
import { computed, ref } from 'vue'

// TODO：声明 name = ref('')
// TODO：声明 greeting = computed(() => ...)，name 为空时返回“请输入名字”，否则返回“Hello, ” + name
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-1.2 · script setup</p>
      <h1>script setup：更省事的组件写法</h1>
      <p class="hint">顶层声明的状态与计算属性自动进入模板。</p>
      <label>
        名字
        <input v-model="name" placeholder="输入名字" />
      </label>
      <p class="value">{{ greeting ?? '待实现' }}</p>
    </section>
  </main>
</template>
