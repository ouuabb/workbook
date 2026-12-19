<script setup>
const emit = defineEmits(['saveDraft'])

function save() {
  emit('saveDraft')
}
</script>

<template>
  <div class="row">
    <button type="button" @click="save">保存草稿</button>
  </div>
</template>
