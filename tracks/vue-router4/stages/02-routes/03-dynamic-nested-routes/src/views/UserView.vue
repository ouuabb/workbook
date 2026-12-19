<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section>
    <h2>用户：{{ route.params.id }}</h2>
    <p>当前用户路由：<code>{{ route.fullPath }}</code></p>
    <p class="hint">父组件里的 &lt;RouterView /&gt; 用来显示子路由。</p>
    <RouterView v-slot="{ Component }">
      <component :is="Component" v-if="Component" />
      <p v-else class="hint">还没有匹配到子路由，请访问 /users/{{ route.params.id }}/posts。</p>
    </RouterView>
  </section>
</template>
