<script setup>
import AppInput from './AppInput.vue'

const props = defineProps({
  title: { type: String, required: true },
  rows: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:rows'])

function update(index, field, value) {
  const next = props.rows.map((row, rowIndex) =>
    rowIndex === index ? { ...row, [field]: value } : { ...row },
  )
  emit('update:rows', next)
}

function add() {
  emit('update:rows', [...props.rows, { key: '', value: '' }])
}

function remove(index) {
  emit(
    'update:rows',
    props.rows.filter((_, rowIndex) => rowIndex !== index),
  )
}
</script>

<template>
  <div class="section">
    <div class="section-head">
      <h2>{{ title }}</h2>
      <button class="btn ghost" type="button" @click="add">+ 添加</button>
    </div>

    <p v-if="!rows.length" class="kv-empty">暂无内容。</p>

    <div v-for="(row, index) in rows" :key="index" class="kv-row">
      <AppInput
        :model-value="row.key"
        placeholder="名称"
        aria-label="名称"
        @update:model-value="update(index, 'key', $event)"
      />
      <AppInput
        :model-value="row.value"
        placeholder="值"
        aria-label="值"
        @update:model-value="update(index, 'value', $event)"
      />
      <button class="kv-remove" type="button" title="删除这一行" @click="remove(index)">×</button>
    </div>
  </div>
</template>
