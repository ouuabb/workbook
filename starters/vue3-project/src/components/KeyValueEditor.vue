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
        @impl VUE3-6.1.1 这里实现了模板 ref 是什么：`:ref` 接收一个函数，
        Vue 在元素挂载时把真实 DOM 传进来、卸载时传 null。把每个下标对应的
        输入框存进 rowInputs，就得到了「可以按行号精确聚焦」的 DOM 句柄。
      -->
      <input
        class="app-input kv-editor__key"
        :value="row.key"
        placeholder="键"
        @input="patchRow(index, { key: $event.target.value })"
        :ref="(el) => setRowInput(index, el)"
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

/**
 * @impl VUE3-7.3.1 这里实现了 v-model 在组件上展开成什么：
 * 父组件写 `<KeyValueEditor v-model="draft.headers" />`，编译后就是
 * `<KeyValueEditor :model-value="draft.headers" @update:model-value="draft.headers = $event" />`。
 * 所以子组件必须接收名为 modelValue 的 prop，并派发名为 update:modelValue 的事件。
 */
const props = defineProps({
  // 数组默认值必须用工厂函数，否则所有实例共享同一个数组引用。
  modelValue: { type: Array, default: () => [] },
  addLabel: { type: String, default: '新增一行' },
  valuePlaceholder: { type: String, default: '值，可用 {{变量名}}' },
})

const emit = defineEmits({
  // 运行时校验：只有数组才算合法的编辑结果。
  'update:modelValue': (value) => Array.isArray(value),
})

// 直接读 props 的数组；不复制、不缓存，保证父组件换引用时这里立刻跟上。
const rows = computed(() => props.modelValue)

// 行号 → 键输入框 DOM。用 Map 而不是数组，删除行时不会残留错位的引用。
const rowInputs = new Map()

/**
 * @impl VUE3-6.1.2 这里实现了模板 ref 获取 DOM：`:ref` 的函数形态让我们能为
 * 「每一行动态产生的输入框」分别保存引用。el 为 null 表示该元素被卸载，顺手清掉登记，
 * 避免 Map 里留下已经脱离文档的节点。
 */
function setRowInput(index, el) {
  if (el) rowInputs.set(index, el)
  else rowInputs.delete(index)
}

/**
 * @impl VUE3-7.2.1 这里实现了自定义事件是什么：子组件不拥有数据，用户改一行时
 * 把「整份新数组」通过 update:modelValue 交给父组件。父组件用 v-on（模板里的 @update:model-value）
 * 监听，于是「数据只能由父组件改」这条规则在组件边界上成立。
 */
function commit(nextRows) {
  emit('update:modelValue', nextRows)
}

// 局部修改一行：复制出新数组再把目标行替换掉，避免直接改 props 里的对象。
function patchRow(index, patch) {
  commit(props.modelValue.map((row, i) => (i === index ? { ...row, ...patch } : row)))
}

function toggleRow(index, enabled) {
  patchRow(index, { enabled })
}

function removeRow(index) {
  commit(props.modelValue.filter((_, i) => i !== index))
}

/**
 * 新增一行并立刻聚焦。
 *
 * @impl VUE3-6.1.5 这里实现了 nextTick 是什么：`commit()` 只是把新数组 emit 出去，
 * 新行要等父组件更新 props、本组件重新渲染之后才存在。await nextTick() 等到 DOM 更新完成，
 * 这时 rowInputs 里才有这一行的输入框，focus 才有效。
 */
async function addRow() {
  const nextRows = [...props.modelValue, { id: uid('kv'), key: '', value: '', enabled: true }]
  commit(nextRows)
  await nextTick()
  const input = rowInputs.get(nextRows.length - 1)
  input?.focus()
}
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
