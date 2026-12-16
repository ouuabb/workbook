<script setup lang="ts">
// TODO：声明 interface Props，并补全 defineProps 与 withDefaults
interface Props {}

const props = withDefaults(defineProps<Props>(), {})
</script>

<template>
  <div class="box">
    <h2>{{ props.title ?? 'title 还没有声明' }}</h2>
    <p class="small">tone：{{ props.tone ?? 'tone 没有默认值' }}</p>
    <ul v-if="(props.rows ?? []).length">
      <li v-for="row in props.rows" :key="row">{{ row }}</li>
    </ul>
    <p v-else class="small">rows 为空。</p>
  </div>
</template>
