<script setup>
// TODO：补全运行时声明：
// title: String, required
// tone: String, default 'default', validator 只允许 'default' 与 'accent'
// rows: Array, default: () => []
const props = defineProps({})
</script>

<template>
  <div class="box">
    <h2>{{ props.title ?? 'title 还没有声明' }}</h2>
    <p class="small">tone：{{ props.tone ?? '未声明' }}</p>
    <ul v-if="(props.rows ?? []).length">
      <li v-for="row in props.rows" :key="row">{{ row }}</li>
    </ul>
    <p v-else class="small">rows 为空。</p>
  </div>
</template>
