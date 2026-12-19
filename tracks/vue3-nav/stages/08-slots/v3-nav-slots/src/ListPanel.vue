<script setup>
// TODO：声明 items 与 title props
</script>

<template>
  <section class="panel">
    <header>
      <!-- TODO：具名插槽 header，后备内容为 title -->
      <p>{{ title }}</p>
    </header>
    <main>
      <!-- TODO：默认作用域插槽，绑定 :items="items" -->
    </main>
    <footer>
      <!-- TODO：具名插槽 footer -->
    </footer>
  </section>
</template>
