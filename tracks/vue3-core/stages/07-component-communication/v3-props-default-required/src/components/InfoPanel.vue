<script setup>
// TODO：声明 title（String, required）、tone（String, default 'default'）、
// rows（Array, default: () => []）、dense（Boolean, default false）
const props = defineProps({})
</script>

<template>
  <div class="box" :style="props.dense ? 'padding: 6px 12px' : ''">
    <h2>{{ props.title ?? 'title 还没有声明' }}</h2>
    <p class="small">tone：{{ props.tone ?? '未声明' }}，dense：{{ props.dense ?? '未声明' }}</p>
    <ul v-if="(props.rows ?? []).length">
      <li v-for="row in props.rows" :key="row">{{ row }}</li>
    </ul>
    <p v-else class="small">rows 为空。</p>
  </div>
</template>
