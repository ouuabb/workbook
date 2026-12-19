<script setup>
defineProps({
  label: { type: String, default: '默认透传' },
})
</script>

<template>
  <label class="field">
    <span class="small">{{ label }}</span>
    <input />
  </label>
</template>
