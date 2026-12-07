<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 本文件职责：键值行编辑器：props 传入 rows，emits 回传更新。
 * 本阶段目标：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。
 * 关键知识点：ref / reactive、toRefs、computed、watch / watchEffect、生命周期、模板 ref、v-model / $attrs、props / emits、具名插槽
 * 阅读顺序：HomeView.vue → useRequestRunner.js → ResponsePanel.vue → AppInput.vue → KeyValueEditor.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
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

/*
 * 练习指导 · 阶段 02（本文件已完成，是“受控组件”的样板）
 *
 * 本文件练什么：父级持有数据、子级只负责渲染和发事件（单向数据流）。
 *   输入：props.title（标题）、props.rows（Array<{ key, value }>，父级的数组）。
 *   输出：update:rows 事件，携带“下一份完整数组”，由父级决定是否替换。
 *   为什么不直接改 props.rows：props 只读；子组件改数组会让数据来源变模糊，
 *   也无法在父级做撤销、持久化或校验。
 *
 * 在哪些地方被使用：HomeView（Query 参数、请求头）、RequestDetailView（同两项）。
 *
 * 验收：
 *   - 点“+ 添加”多一行空键值；删除按钮只删当前行；
 *   - 在任一行输入，父级 draft.params / draft.headers 立刻更新；
 *   - 空 key 的行在发送时被 format.js 的 toHeaderObject/appendQuery 过滤掉。
 *
 * 常见错误：
 *   - 用 :key="index" 删除中间行时复用错 DOM（本文件用了 index，练习时想想
 *     为什么这里还能接受、什么情况下必须换成稳定 id）；
 *   - 直接 props.rows.push(...)：Vue 会告警 “Set operation on key ... failed”，
 *     且父级 store 不会按预期更新；
 *   - 只 emit 变化的那一行而不是完整数组，父级无法直接替换。
 *
 * 参考版：starters/vue3-project/src/stages/02-workbench/KeyValueEditor.vue
 * 本阶段不要改这个文件；把注意力放在 HomeView 如何接住 update:rows。
 */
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
