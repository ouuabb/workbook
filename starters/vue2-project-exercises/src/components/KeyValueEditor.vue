<template>
  <div class="kv-editor">
    <div v-if="rows.length === 0" class="kv-empty">
      {{ emptyText }}
    </div>

    <div v-else class="kv-list">
      <div v-for="(row, index) in rows" :key="row.id" class="kv-row">
        <!-- 开关：enabled 为 false 的行不参与发送，但保留在界面上。 -->
        <input
          class="kv-check"
          type="checkbox"
          :checked="row.enabled"
          :aria-label="`启用第 ${index + 1} 行`"
          @change="toggleRow(index, $event.target.checked)"
        />

        <input
          class="input"
          :value="row.key"
          :placeholder="keyPlaceholder"
          @input="updateRow(index, { key: $event.target.value })"
        />

        <input
          class="input"
          :value="row.value"
          :placeholder="valuePlaceholder"
          @input="updateRow(index, { value: $event.target.value })"
        />

        <button class="btn btn-ghost btn-sm" type="button" title="删除这一行" @click="removeRow(index)">
          ✕
        </button>
      </div>
    </div>

    <div>
      <button class="btn btn-sm" type="button" @click="addRow">+ {{ addLabel }}</button>
    </div>
  </div>
</template>

<script>
/*
 * 本文件教什么：
 *   自定义 v-model 名、数组行的不可变更新、深层响应式与“不要直接改 prop”的边界。
 * API / 语法最小用法：
 *   <KeyValueEditor v-model="draft.headers" key-placeholder="Header 名" value-placeholder="Header 值" />
 *   父级写 v-model，等价于 :rows="draft.headers" @change="draft.headers = $event"
 * 在数据流里起什么作用：
 *   组件不持有行的副本，只把“用户想改成什么”通过 change 事件交回父级；
 *   父级更新 rows 后，新数组流回子组件，界面随之刷新。
 * 常见错误：
 *   1. 在子组件里 this.rows.push(...)：直接修改 prop 指向的数组，父级数据被偷偷改掉；
 *   2. 只改 row.key 然后 emit 原数组：父级拿到同一个引用，可能因引用未变而跳过更新；
 *   3. v-model 写成 value/input 却声明 model: { prop: 'rows' }：事件名对不上，输入没有反应。
 * 相关文件：
 *   src/components/AppInput.vue（默认 v-model）、src/views/RequestDetailView.vue、src/views/EnvironmentsView.vue。
 * 阅读顺序：
 *   src/components/AppInput.vue → 本文件 → src/views/RequestDetailView.vue。
 */

import { createId } from '@/utils/id'

/*
 * ── 逐段导读：为什么用 model 自定义 v-model 的事件名 ───────────
 *
 * 【1】Vue 2 默认 v-model 是 value/input，但“行数组”变化用 input 语义不准确。
 *   组件通过 model: { prop: 'rows', event: 'change' } 声明：
 *   父组件写 v-model="draft.params"，等价于 :rows="draft.params" @change="draft.params = $event"。
 *   事件名 change 更像“整组行变化”，而不是“用户输入了一个字符”；
 *   也让同一组件可以同时支持 v-model 与显式 @change。
 *
 * 【2】为什么每次增删行都 emit 整个新数组，而不是直接改 props.rows。
 *   直接 push 到 props 数组会修改父组件状态（对象引用共享），Vue 能检测但不符合单向数据流；
 *   更隐蔽的是父组件可能冻结/替换数组，子组件继续持有旧引用。
 *   emit 新数组让父组件决定是否接受，数据流单向、可追踪。
 *
 * 【3】行 id 的作用。
 *   :key="row.id" 保证删除中间行时 DOM 不会错位；id 由 createId('kv') 生成，
 *   导入的旧数据可能没有 id，normalizeRows 会补一个（仅内存，不写回 store）。
 *   不要用 index 作为 key：删除第一行后，第二行的输入框会复用第一行的 DOM，
 *   光标/输入法状态错乱。
 *
 * 【4】空行保留。
 *   “添加一行”插入 {key:'',value:'',enabled:true}；runner 发送时会过滤空 key。
 *   保留空行让用户能连续输入，不必每填一行就点一次添加；
 *   代价是数据里可能有多余空行，保存前可以清理，但本项目选择保留（用户可能只是没填完）。
 *
 * 【5】启用开关。
 *   每行有 enabled 复选框；不发 disabled 的行是“软删除”，
 *   比删掉再重新输入更友好，也让“临时关掉一个 header”成为零成本操作。
 *
 * 【6】粘贴多行。
 *   pasteText 把 "Key: Value" 或 "Key=Value" 的文本批量转成行；
 *   解析失败的行保留原文在 key 里，不丢用户输入。
 *   这个功能不依赖剪贴板 API，用户手动粘贴到 textarea 即可。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. model 的 prop 写成 value、event 写成 input，却仍用 rows 作为 prop 名：
 *    v-model 不会生效，父组件值永远不变。
 * 2. 在子组件里 this.rows.push(...)：修改 prop，控制台警告；
 *    应构造 rows.concat([...]) 后 emit。
 * 3. 删除行后不 emit：父组件仍保留旧数组，界面与数据不一致。
 * 4. 复选框 v-model 直接绑 row.enabled：行对象是子组件内部副本时没问题，
 *    但本组件收到的是父数组引用，直接改会污染父状态；toggle 里复制行再 emit。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 的自定义 v-model 参数写成 v-model:rows，事件名 update:rows；
 * 若沿用 Vue 2 的 model 选项，需要使用 compat 构建或手动 props/emits。
 * 本组件的 rows/change 契约在迁移时要同步改父组件模板，不能只改子组件。
 */
export default {
  name: 'KeyValueEditor',

  // @card VUE3-7.3.2 Vue 2 对应写法是 model 选项：Vue 3 通过 v-model:rows="draft.headers"（参数化 v-model）
  // 支持多个具名 v-model；Vue 2 一个组件只能有一个 v-model，想换 prop/event 名必须写
  // model: { prop: 'rows', event: 'change' }。本组件的 v-model 因此展开为 :rows + @change，
  // 而不是默认的 :value + @input——这正是 model 选项存在的意义。
  model: {
    prop: 'rows',
    event: 'change'
  },

  props: {
    // @card VUE3-2.2.3 Vue 2 对应写法是“data() 的深层递归 getter/setter”：Vue 3 的 reactive(obj) 返回深层代理，
    // 嵌套对象/数组的读写都会被拦截；Vue 2 在组件初始化时递归遍历 data（以及 props 对象）的每一层，
    // 用 Object.defineProperty 逐个属性安装 getter/setter，数组则重写 push/splice 等方法。
    // 因此 row.key 的修改在 Vue 2 里也能触发更新；但跨组件直接改 prop 仍然违反单向数据流，
    // 本组件统一通过 emit 让父级替换数组，避免依赖“能检测到”这一实现细节。
    rows: {
      type: Array,
      required: true
    },

    keyPlaceholder: {
      type: String,
      default: 'Key'
    },

    valuePlaceholder: {
      type: String,
      default: 'Value'
    },

    addLabel: {
      type: String,
      default: '添加一行'
    },

    emptyText: {
      type: String,
      default: '还没有内容，点击下方按钮添加一行'
    }
  },

  methods: {
    // TODO [阶段 4 · 请求编辑与表单] @todo VUE3-7.1.4
    // 目标：遵守“props 只读”，把“修改一行”做成不可变更新，再通过 change 事件交回父级
    // 输入：index 行号；patch 形如 { key } / { value } / { enabled }
    // 输出：新数组 + 新行对象；父级 v-model 收到 @change(rows) 后替换自己的数组
    // 验收：编辑任意一行后父级原数组引用不变（父级打印 rows === nextRows 为 false）；控制台无 prop 修改警告
    // 提示：用 map 生成新数组、{ ...row, ...patch } 生成新行；不要写 this.rows[index].key = ...
    // 占位：直接原地修改父级数组里的行对象，再把同一个数组 emit 回去。
    updateRow(index, patch) {
      Object.assign(this.rows[index], patch)
      this.emitChange(this.rows)
    },

    toggleRow(index, enabled) {
      this.updateRow(index, { enabled: Boolean(enabled) })
    },

    addRow() {
      const nextRows = this.rows.concat({
        id: createId('kv'),
        key: '',
        value: '',
        enabled: true
      })
      this.emitChange(nextRows)
    },

    removeRow(index) {
      const nextRows = this.rows.filter((row, currentIndex) => currentIndex !== index)
      this.emitChange(nextRows)
    },

    // TODO [阶段 4 · 请求编辑与表单] @todo VUE3-7.2.2
    // 目标：用 this.$emit('change', rows) 把新数组交回父级，事件名与 model.event 保持一致
    // 输入：rows（新的行数组，已由不可变更新生成）
    // 输出：父级 v-model/@change 收到数组并替换自己的数据；组件内不直接改父级 prop
    // 验收：编辑一行后父级 headers 数组更新；在父级监听 @change 能打印到新数组；控制台无 prop 修改警告
    // 提示：事件名区分大小写，统一 kebab-case；Vue 2 没有 defineEmits，$emit 就是全部契约
    // 占位：方法为空，编辑行不会同步到父级（页面仍能渲染）。
    emitChange(rows) {
      void rows
    }
  }
}
</script>

<style scoped>
.kv-editor {
  display: grid;
  gap: 8px;
}

.kv-check {
  width: 16px;
  height: 16px;
  margin: 0 auto;
}

/* 窄屏时把四列压成两行：开关 + Key 一行，Value + 删除一行。 */
@media (max-width: 640px) {
  .kv-row {
    grid-template-columns: 26px minmax(0, 1fr) 30px;
  }

  .kv-row .input:nth-of-type(2) {
    grid-column: 2 / 3;
  }
}
</style>
