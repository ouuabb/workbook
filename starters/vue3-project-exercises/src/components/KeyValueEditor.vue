<template>
  <div class="kv-editor">
    <div v-if="rows.length" class="kv-editor__head" aria-hidden="true">
      <span>启用</span>
      <span>键</span>
      <span>值</span>
      <span></span>
    </div>

    <p v-else class="kv-editor__empty">还没有条目，点下面的按钮新增一行。</p>

    <div
      v-for="(row, index) in rows"
      :key="row.id"
      class="kv-editor__row"
      :class="{ 'is-off': !row.enabled }"
    >
      <input
        class="kv-editor__check"
        type="checkbox"
        :checked="row.enabled"
        :aria-label="`启用第 ${index + 1} 行`"
        @change="toggleRow(index, $event.target.checked)"
      />
      <!--
        TODO [阶段 9 · 生命周期与清理] @todo VUE3-6.1.1
        目标：用模板 ref 的函数形态收集每一行的键输入框，实现「按行号精确聚焦」
        输入：index（行号）、el（挂载时是 DOM，卸载时是 null）
        输出：把 el 传进 setRowInput(index, el)
        验收：新增行后能 focus 到该行；删除行后不再持有已卸载的节点
        提示：:ref 可以是函数，Vue 在挂载/卸载时各调用一次
        占位实现：这里没有绑定 ref，DOM 引用永远拿不到。 -->
      <input
        class="app-input kv-editor__key"
        :value="row.key"
        placeholder="键"
        @input="patchRow(index, { key: $event.target.value })"
        data-ref-placeholder="练习 6.1.1：这里应写 :ref=(el) => setRowInput(index, el)"
      />
      <input
        class="app-input kv-editor__value"
        :value="row.value"
        :placeholder="valuePlaceholder"
        @input="patchRow(index, { value: $event.target.value })"
      />
      <button
        class="kv-editor__remove"
        type="button"
        :aria-label="`删除第 ${index + 1} 行`"
        @click="removeRow(index)"
      >
        ×
      </button>
    </div>

    <AppButton variant="ghost" size="sm" @click="addRow">+ {{ addLabel }}</AppButton>
  </div>
</template>

<script setup>
/**
 * 本文件教什么：
 *   1. 组件上的 v-model 展开：modelValue prop + update:modelValue 事件。
 *   2. 自定义事件是什么：子组件把「用户改了哪一行」通知父组件，自己不改数据。
 *   3. 模板 ref 的两种用法：取 DOM（本文件）与取组件实例（见 ResponsePanel.vue）。
 *   4. nextTick：等新增的那一行真正渲染完成后再聚焦。
 * API / 语法最小用法：
 *   ```vue
 *   <KeyValueEditor v-model="draft.headers" add-label="新增请求头" />
 *   ```
 *   等价于 `:model-value="draft.headers" @update:model-value="draft.headers = $event"`。
 * 在数据流里起什么作用：
 *   请求头 / 查询参数 / 环境变量三处共用的「键值表编辑器」。
 *   数据始终由父组件持有，本组件只产出「改完的新数组」并交给父组件。
 * 常见错误：
 *   1. 直接 `props.modelValue.push(...)` → 改了父数据却绕过 emit，编辑历史不可追溯，且 props 只读会告警。
 *   2. 用 `:key="index"` 当行 key → 删除中间行后输入框内容错位；必须用稳定的 row.id。
 *   3. `addRow()` 后立刻 focus → 新行还没渲染，`input` 是 undefined，要用 await nextTick()。
 *   4. 忘写 `default: () => []` → 所有实例共享同一个空数组。
 * 相关文件：
 *   src/components/AppInput.vue（props/emit 基础）、src/components/AppButton.vue、
 *   src/views/RequestDetailView.vue 与 src/views/EnvironmentsView.vue（使用方）。
 * 阅读顺序：
 *   AppInput.vue → KeyValueEditor.vue → ResponsePanel.vue（模板 ref 取组件实例）。
 */

//
// 【十一、验收自查】
// 1. 新增行后可以立即输入。
// 2. 删除行后剩余行不重排错位。
// 3. 停用行不参与提交。
// 4. 父组件收到完整数组。


//
// 【九、props 与 emit】
// 1. modelValue：行数组。
// 2. addLabel：新增按钮文案。
// 3. valuePlaceholder：值输入占位。
// 4. update:modelValue：每次编辑后发出。
// 5. 数组必须整体替换，父组件才会感知。
//
// 【十、练习】
// 1. 支持导入文本。
// 2. 键名重复高亮。


//
// 【七、行编辑器的要点】
// 1. 每行有启用、键、值、删除。
// 2. 删除整行后至少保留一行空行。
// 3. 切换启用不影响键值。
// 4. 组件不关心语义，只维护数组形状。
//
// 【八、练习】
// 1. 支持批量粘贴多行。
// 2. 重复键提示。

// ────────────────────────────────────────────────────────────
// 本文件精读（续）：键值对编辑器
// 请求头、查询参数、环境变量都用它，是复用最多的组件
// ────────────────────────────────────────────────────────────
//
// 【八、数据契约】
// 1. rows 形状：{ id, key, value, enabled } 的数组。
// 2. 由父组件传入（modelValue），组件不自己持久化。
// 3. 每次修改都 emit 新数组，父组件负责写回。
// 4. 为什么用 v-model 而不是 onChange 回调？
//    v-model 是 Vue 里双向绑定的统一写法，父组件更简洁。
//
// 【九、行操作】
// 1. patchRow(index, patch)：浅合并，保持其余字段不变。
// 2. addRow()：追加一个空行，id 用 uid('kv')。
// 3. removeRow(index)：splice 删除单行。
// 4. toggleRow(index)：切换 enabled。
// 5. 为什么每行要有 id？v-for 的 key 用 id 比用 index 稳定。
//
// 【十、校验】
// 1. 提交时过滤掉「启用但 key 为空」的行。
// 2. 未启用的行保留但发送时不带。
// 3. 为什么在组件里过滤？父组件拿到的就是干净数据。
//
// 【十一、模板】
// 1. 每行：复选框、key 输入、value 输入、删除按钮。
// 2. 底部：新增按钮。
// 3. 空态：没有行时显示一句提示。
//
// 【十二、样式】
// 1. 三列网格：开关 / 键 / 值 / 操作。
// 2. 窄屏下改为两行布局。
//
// 【十三、反例】
// 反例一：直接修改 props 数组元素
//   问题：违反单向数据流，父组件状态来源不清。
// 反例二：key 用 index
//   问题：删除中间行后，输入框焦点错位。
// 反例三：空 key 也提交
//   问题：后端返回 400，排查变慢。
//
// 【十四、练习】
// 1. 增加拖拽排序。
// 2. 支持从文本批量粘贴（key: value 每行一条）。
//
// ────────────────────────────────────────────────────────────

import { computed, nextTick } from 'vue'

import AppButton from './AppButton.vue'
import { uid } from '@/utils/id'

// TODO [阶段 4 · 请求编辑与表单] @todo VUE3-7.3.1
// 目标：把「组件上的 v-model」还原成 modelValue prop + update:modelValue 事件
// 输入：父组件写的 `<KeyValueEditor v-model="draft.headers" />`
// 输出：子组件接收 modelValue（数组，默认值用工厂函数），并派发 update:modelValue
// 验收：父页面传入 headers 后表格显示出来；编辑后父组件的数组同步变化
// 提示：v-model 展开为 :model-value + @update:model-value；默认值写 default: () => []
// 占位实现：不声明 modelValue，行列表恒为空，表格只显示空态提示。
// 占位：暂不声明 modelValue prop 与 update:modelValue 事件，只保留展示用的两个 prop。
const props = defineProps({
  addLabel: { type: String, default: '新增一行' },
  valuePlaceholder: { type: String, default: '值，可用 {{变量名}}' },
})

const emit = defineEmits({})
void emit
void props

// 直接读 props 的数组；不复制、不缓存，保证父组件换引用时这里立刻跟上。
// 占位：不读父组件的 modelValue，行列表恒为空（练习 7.3.1 完成后改成 computed(() => props.modelValue)）。
const rows = computed(() => [])

// 行号 → 键输入框 DOM。用 Map 而不是数组，删除行时不会残留错位的引用。
const rowInputs = new Map()

// TODO [阶段 9 · 生命周期与清理] @todo VUE3-6.1.2
// 目标：为「每一行动态渲染的输入框」保存/清理 DOM 引用
// 输入：index（行号）、el（DOM 元素或 null）
// 输出：el 非空时登记到 rowInputs，el 为 null（卸载）时删除对应登记
// 验收：删除中间行后 Map 里不残留脱离文档的节点；新增行能按行号取到输入框
// 提示：:ref 的函数形态在挂载时传元素、卸载时传 null；用 Map 而不是数组避免错位
// 占位实现：不做任何登记，rowInputs 恒为空。

// TODO [阶段 4 · 请求编辑与表单] @todo VUE3-7.2.1
// 目标：实现自定义事件的「上报」侧：子组件不拥有数据，改完把整份新数组交回父组件
// 输入：nextRows（编辑后的完整行数组）
// 输出：emit('update:modelValue', nextRows)
// 验收：在父页面改一行键值，父组件持有的数组同步变化；子组件自身不保留副本
// 提示：事件名必须是 update:modelValue（v-model 的约定）；数组整体替换而不是 push
// 占位实现：commit 收到数组后直接丢弃，编辑不会回传（页面仍可打开）。

// 局部修改一行：复制出新数组再把目标行替换掉，避免直接改 props 里的对象。
function patchRow(index, patch) {
  commit(rows.value.map((row, i) => (i === index ? { ...row, ...patch } : row)))
}

function toggleRow(index, enabled) {
  patchRow(index, { enabled })
}

function removeRow(index) {
  commit(rows.value.filter((_, i) => i !== index))
}

// TODO [阶段 9 · 生命周期与清理] @todo VUE3-6.1.5
// 目标：新增一行后，等 DOM 真正渲染完成再聚焦到新行的键输入框
// 输入：当前行数组 modelValue、rowInputs（行号 → DOM）
// 输出：emit 出追加后的新数组，并 focus 最后一行的键输入框
// 验收：点「+ 新增一行」后光标直接落在新行，无需再点一次输入框
// 提示：emit 只是交给父组件，DOM 要等下一轮更新；await nextTick() 后再取 rowInputs
// 占位实现：点击新增按钮没有任何反应（不发事件、不聚焦）。
</script>

<style scoped>
.kv-editor {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.kv-editor__head,
.kv-editor__row {
  display: grid;
  grid-template-columns: 46px minmax(120px, 1fr) minmax(140px, 1.4fr) 34px;
  gap: 8px;
  align-items: center;
}

.kv-editor__head {
  color: var(--muted);
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.kv-editor__empty {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
}

.kv-editor__row.is-off .kv-editor__key,
.kv-editor__row.is-off .kv-editor__value {
  opacity: 0.55;
  text-decoration: line-through;
}

.kv-editor__remove {
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  font-size: 16px;
  line-height: 1;
  padding: 6px 0;
  cursor: pointer;
}

.kv-editor__remove:hover {
  border-color: var(--danger-line);
  color: var(--danger);
}
</style>
