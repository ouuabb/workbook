<template>
  <section class="panel">
    <h2>用户 {{ id }}</h2>
    <p>动态参数来自路由 props：<code>{{ id }}</code></p>
    <p class="hint">下面是子路由出口：</p>
    <router-view />
  </section>
</template>

<script>
export default {
  name: 'UserView',
  props: ['id'],
}
</script>
