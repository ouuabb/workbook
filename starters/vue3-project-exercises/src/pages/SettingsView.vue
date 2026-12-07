<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="page-head">
    <h1>设置</h1>
    <p class="lead">这里是嵌套路由：设置页本身只负责导航。</p>
  </div>

  <nav class="settings-nav">
    <RouterLink to="/settings/general">通用</RouterLink>
    <RouterLink to="/settings/data">数据</RouterLink>
  </nav>

  <RouterView />
</template>
