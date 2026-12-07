<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 本文件职责：键值行编辑器：props 传入 rows，emits 回传更新。
 * 本阶段目标：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。
 * 关键知识点：ref / reactive、toRefs、computed、watch / watchEffect、生命周期、模板 ref、v-model / $attrs、props / emits、具名插槽
 * 阅读顺序：HomeView.vue → useRequestRunner.js → ResponsePanel.vue → AppInput.vue → KeyValueEditor.vue
 *
 * 阅读提示：先看阶段 README，再顺着本文件的注释和数据流读；不要只看最后的模板。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 ref 是什么](https://cordis.234.wiki/notes/9b581499-812c-413f-84e2-635201f7f6b1)
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 ref 与 reactive 对比](https://cordis.234.wiki/notes/db6a35d7-0c01-443e-ad68-97c82e3d2a40)
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 * - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 * - [Vue 3 的 watchEffect 是什么](https://cordis.234.wiki/notes/7ae8aace-3f74-4e00-a06b-932ad694204d)
 * - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 * - [Vue 3 的 ref 如何获取 DOM 与组件实例](https://cordis.234.wiki/notes/ac92f87e-ef37-4a94-a8e5-fa564970bec6)
 * - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 * - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 * - [Vue 3 的 slots 是什么](https://cordis.234.wiki/notes/b5297117-c826-4d75-87b0-548932c6d14b)
 *
 */

import AppInput from './AppInput.vue'

const props = defineProps({
  title: { type: String, required: true },
  rows: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:rows'])

/**
 * 为什么这里不直接写 props.rows[index][field] = value？
 *
 * props 是父组件的数据，子组件不能直接改。这里每次都生成一个新数组，
 * 只替换目标行；父组件收到 update:rows 后再决定要不要替换自己的 rows。
 *
 * 这就是“单向数据流 + 自定义事件”的最小闭环：
 * 父传 props → 子 emit → 父更新 → 新 props 再传给子。
 */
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
