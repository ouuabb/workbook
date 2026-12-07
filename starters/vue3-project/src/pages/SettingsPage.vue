<script setup>
/**
 * 设置的父页面。
 *
 * 两个子页面共用一个布局，tabs 只是 RouterLink。
 * 子页面通过 <RouterView> 渲染。
 */
</script>

<template>
  <section class="page">
    <h1>设置</h1>
    <p class="muted">这里是嵌套路由：父页面负责 tabs，子页面负责具体设置。</p>

    <nav class="tabs" aria-label="设置分类">
      <RouterLink :to="{ name: 'settings-profile' }">读者资料</RouterLink>
      <RouterLink :to="{ name: 'settings-appearance' }">显示</RouterLink>
    </nav>

    <RouterView />
  </section>
</template>
