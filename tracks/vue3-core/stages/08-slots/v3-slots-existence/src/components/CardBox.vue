<script setup>
// TODO：在模板中用 $slots 条件渲染 actions 与 footer 容器
</script>

<template>
  <section class="box">
    <div class="actions">
      <slot name="actions" />
    </div>
    <div class="content">
      <slot />
    </div>
    <footer class="footer">
      <slot name="footer" />
    </footer>
  </section>
</template>
