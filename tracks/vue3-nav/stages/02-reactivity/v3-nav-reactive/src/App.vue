<script setup>
import { reactive } from 'vue'

// TODO：声明 state = reactive({ name: '', items: [] })
// TODO：实现 addItem()
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.2 · reactive</p>
      <h1>reactive：一组状态的对象盒子</h1>
      <p class="hint">把相关字段收进一个响应式对象。</p>
      <template v-if="state">
        <label>
          新条目
          <input v-model="state.name" placeholder="输入条目" />
        </label>
        <button type="button" @click="addItem?.()">添加</button>
        <p v-if="!state.items.length" class="hint">还没有内容</p>
        <ul v-else>
          <li v-for="(item, index) in state.items" :key="index">{{ item }}</li>
        </ul>
      </template>
    </section>
  </main>
</template>
