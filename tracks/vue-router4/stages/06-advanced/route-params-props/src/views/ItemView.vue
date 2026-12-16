<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps({ id: { type: String, default: '' } })
const route = useRoute()
const loadedId = ref('')
const loadLog = ref([])

const currentId = computed(() => props.id || String(route.params.id ?? ''))

// TODO: 用 watch 监听 props.id（提示：watch(() => props.id, (newId) => { ... })）
// 每次 id 变化时：把 loadedId 设为 newId，并向 loadLog 追加 '加载 ' + newId
</script>

<template>
  <section>
    <h2>条目详情（ItemView）</h2>
    <p>props.id：<code>{{ props.id || '（未通过 props 传入）' }}</code></p>
    <p>route.params.id：<code>{{ route.params.id }}</code></p>
    <p>currentId：<code>{{ currentId }}</code></p>
    <p>loadedId：<code>{{ loadedId || '待实现' }}</code></p>
    <p>加载日志：<code>{{ loadLog.join(' → ') || '（空）' }}</code></p>
  </section>
</template>
