<template>
  <section class="panel">
    <h2>设置</h2>
    <p>父组件里的 router-view 用于渲染 settings 的子路由。</p>
    <router-view />
  </section>
</template>

<script>
export default {
  name: 'SettingsView',
}
</script>
