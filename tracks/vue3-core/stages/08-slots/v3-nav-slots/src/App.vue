<script setup>
import { ref } from 'vue'
import ListPanel from './ListPanel.vue'

const list = ref([
  { id: 1, text: '第一项' },
  { id: 2, text: '第二项' },
  { id: 3, text: '第三项' },
])
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-8.1 · 插槽</p>
      <h1>插槽：让父组件往里填内容</h1>
      <ListPanel :items="list" title="默认标题">
        <template #header>自定义标题</template>
        <template #default="{ items }">
          <ul>
            <li v-for="item in items" :key="item.id">{{ item.text }}</li>
          </ul>
        </template>
        <template #footer>
          <button type="button">关闭</button>
        </template>
      </ListPanel>
    </section>
  </main>
</template>
