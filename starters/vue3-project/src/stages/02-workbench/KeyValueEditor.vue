<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 【本文件在教什么】
 * “数组型表单”的标准套路，把 props / emits 的单向数据流讲透：
 * 父组件持有数组 → 子组件只读（props.rows）→ 用户操作时子组件不直接改数组，而是造一份新数组 emit 回去。
 * 同时演示两个写法差异：这里的 prop 叫 rows、事件叫 update:rows，所以父组件既可以写
 * `:rows + @update:rows`，也可以写 `v-model:rows="draft.params"`（Vue 3 会展开成这两半）。
 *
 * 【API 最小用法】
 *   // 父组件（HomeView / RequestDetailView 的实际写法）
 *   <KeyValueEditor title="Query 参数" :rows="draft.params" @update:rows="draft.params = $event" />
 *   // 等价的语法糖
 *   <KeyValueEditor title="Query 参数" v-model:rows="draft.params" />
 *
 *   // 子组件
 *   const props = defineProps({ title: { type: String, required: true }, rows: { type: Array, default: () => [] } })
 *   const emit = defineEmits(['update:rows'])
 *   emit('update:rows', 新数组)
 *
 * 【在本项目的数据流】
 *   store 里的请求对象 → RequestDetailView 复制成 draft（reactive）→ draft.params 是 [{key,value}, ...]
 *     → 本组件 props.rows
 *     → 模板 v-for 渲染成多行 <AppInput>
 *   用户输入 → AppInput emit update:modelValue → 本文件 update(index, field, value)
 *     → 生成一个新数组（只替换目标行）→ emit('update:rows', next)
 *     → 父组件 `draft.params = $event` 整体替换
 *   HomeView 发送请求时，draft.params 又被 format.js 的 appendQuery 拼到 URL 上——所以这里改的每一行都会进出真实请求。
 *   为什么必须“整数组替换”：父组件的 draft 是 reactive 对象，替换字段属性会触发响应；
 *   但更重要的原因是 props 只读，子组件改不动，只能请父组件改。
 *
 * 【常见错误】
 *   1. 子组件里 `props.rows[index].key = value`：能改成功但会警告“改 props”，而且父组件若是只读数据或冻结对象会静默失效。
 *   2. emit 名字写成 'update-rows' 或 'rows-update'：父组件监听不到，界面“输入框能打字但列表不变”。
 *   3. 父组件写 `@update:rows="draft.params.push($event)"`：会变成嵌套数组；正确是整体赋值。
 *   4. `:key="index"` 的取舍：本组件用下标作 key，因为行没有稳定 id；删除中间行时 Vue 会复用 DOM，
 *      显示值仍然正确（值来自 props），但正在聚焦的输入框可能“跳到”另一行。给每行加 id 可以避免。
 *   5. `default: () => []` 写成 `default: []`：数组/对象默认值必须用工厂函数，否则所有实例共享同一个数组。
 *   6. title 标了 required 却忘了传：开发环境会警告，页面上 h2 是空的。
 *
 * 【阅读顺序】
 *   AppInput.vue（v-model 的底层）→ 本文件（数组型 props/emits）→ HomeView.vue（父组件怎么接）
 *   → RequestDetailView.vue（同一组件的第二次使用，注意那里还额外调用了 markDirty()）
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 *   - [Vue 3 的 props 如何实现父传子](https://cordis.234.wiki/notes/029e04bd-fca5-4a11-893c-39e9e2df8c3d)
 *   - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 */

import AppInput from './AppInput.vue'

// title 必填（决定区块标题）；rows 默认给空数组，父组件第一次渲染时不会报 “Cannot read properties of undefined”。
const props = defineProps({
  title: { type: String, required: true },
  rows: { type: Array, default: () => [] },
})

// 只声明一个事件：把“更新后的完整数组”交回父组件。
const emit = defineEmits(['update:rows'])

/**
 * 为什么这里不直接写 props.rows[index][field] = value？
 *
 * props 是父组件的数据，子组件不能直接改。这里每次都生成一个新数组，
 * 只替换目标行；父组件收到 update:rows 后再决定要不要替换自己的 rows。
 *
 * 这就是“单向数据流 + 自定义事件”的最小闭环：
 * 父传 props → 子 emit → 父更新 → 新 props 再传给子。
 *
 * 实现细节：map 里对目标行用 `{ ...row, [field]: value }` 生成新对象，其余行也 `{ ...row }` 复制一份，
 * 所以父组件拿到的是“全新数组 + 全新行对象”，不会与本组件的 props 共享引用。
 * 计算属性名 [field] 是“动态键”：field 传 'key' 或 'value' 都行，省得写两个函数。
 */
function update(index, field, value) {
  const next = props.rows.map((row, rowIndex) =>
    rowIndex === index ? { ...row, [field]: value } : { ...row },
  )
  emit('update:rows', next)
}

// 新增一行空键值；注意仍然是“新数组 + 新对象”，不 push 原数组。
function add() {
  emit('update:rows', [...props.rows, { key: '', value: '' }])
}

// 删除第 index 行：filter 产生新数组，下标不相等的保留。
// 参数名用 `_` 表示“这个值用不到”，是常见的占位写法。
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

    <!-- 空态：rows 是空数组时显示提示；len 为 0 与 undefined 都走这里（default 保证不会是 undefined）。 -->
    <p v-if="!rows.length" class="kv-empty">暂无内容。</p>

    <!-- :key="index" 的理由见文件头“常见错误 4”；这里没有稳定 id 可用。 -->
    <div v-for="(row, index) in rows" :key="index" class="kv-row">
      <!-- 两个 AppInput 都用“完整写法”而不是 v-model：因为要额外把 index、field 一起传进 update()。 -->
      <!-- $event 就是 AppInput emit 出来的新值（事件只有一个参数时可以直接用 $event 拿到）。 -->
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
