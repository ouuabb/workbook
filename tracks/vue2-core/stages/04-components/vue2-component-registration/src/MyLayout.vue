<script>
export default {
  name: 'MyLayout',
  props: {
    title: { type: String, default: '布局' }
  }
}
</script>

<template>
  <div class="panel" style="margin-top: 16px">
    <h2>{{ title }}</h2>
    <slot />
  </div>
</template>
