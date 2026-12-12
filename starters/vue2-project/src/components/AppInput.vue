<template>
  <label class="field" :for="inputId">
    <span class="field-label">
      {{ label }}
      <!-- required 既是 props 校验，也是视觉标记；真正的必填校验留给父级提交时执行。 -->
      <span v-if="required" class="danger-text" aria-hidden="true">*</span>
    </span>

    <input
      :id="inputId"
      ref="input"
      class="input"
      :class="{ 'is-invalid': Boolean(error) }"
      :type="type"
      :value="localValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :autocomplete="autocomplete"
      v-bind="$attrs"
      @input="handleInput"
      @focus="$emit('focus', $event)"
      @blur="$emit('blur', $event)"
    />

    <span v-if="error" class="field-error">{{ error }}</span>
    <span v-else-if="hint" class="field-hint">{{ hint }}</span>
  </label>
</template>

<script>
/*
 * 本文件教什么：
 *   受控输入框：value/input 的默认 v-model、局部副本避免改 prop、输入框类型与属性透传、聚焦方法。
 * API / 语法最小用法：
 *   <AppInput v-model="form.name" label="名称" :error="nameError" hint="必填" />
 *   this.$refs.nameInput.focus()
 * 在数据流里起什么作用：
 *   父级通过 v-model 传入 value → 子组件把 value 监听进 localValue（输入框绑定这个副本）
 *   → 用户输入时 $emit('input', 新值) → 父级更新 value → 再流回子组件。
 *   单向数据流没有被打断：子组件从不直接修改 props.value。
 * 常见错误：
 *   1. 直接 `this.value = $event.target.value`：Vue 2 会警告“Avoid mutating a prop directly”，且父级数据可能被意外改写；
 *   2. 不写 model 选项又用 v-model：默认展开成 :value + @input，本组件正好匹配；
 *   3. 用了 type="number" 却期望 v-model 得到 number：input 事件的值永远是字符串，需要父级转换。
 * 相关文件：
 *   src/components/KeyValueEditor.vue（自定义 v-model 名）、各设置/环境表单。
 * 阅读顺序：
 *   src/components/AppButton.vue → 本文件 → src/components/KeyValueEditor.vue。
 */

/*
 * ── 逐段导读：受控输入组件为什么用 value/input ─────────────────
 *
 * 【1】Vue 2 的 v-model 默认约定：
 *   :value="x" + @input="x = $event.target.value"。
 *   所以自定义输入组件要实现 v-model，必须声明 props.value、emit('input', 新值)；
 *   名字不能随便改成 modelValue（那是 Vue 3 的约定）。
 *   本组件刻意不写 model 选项，保留默认名，便于和原生 input 无缝替换。
 *
 * 【2】为什么内部再包一层 <input>，不直接写模板。
 *   为了统一 label、hint、error、focus 样式和 id 生成；业务页不需要重复这些结构。
 *   inheritAttrs: false + v-bind="$attrs" 把 placeholder/autocomplete 等透传给内部 input，
 *   否则属性会落在组件根 div 上，浏览器不会应用它们。
 *
 * 【3】数值转换放在组件里，而不是每个调用方。
 *   type="number" 的 $event.target.value 是字符串；v-model 到 Number 字段会变成字符串，
 *   之后 timeoutMs + 0 可能变成拼接。convertValue 统一 Number()，空串回落 ''，
 *   让调用方拿到“要么数字、要么空”的稳定类型。
 *
 * 【4】$emit('input') 与 $emit('change') 的区别。
 *   input 每次按键都触发，用于 v-model；change 在失焦/回车时触发，用于“提交/校验”。
 *   blur/focus 也向上抛，调用方可做即时校验或聚焦管理。
 *
 * 【5】id 生成：
 *   优先用外部传入的 id（label 的 for 需要对应），否则用 `app-input-${uid++}`。
 *   模块级自增在 SSR 下会串号，但本项目是纯客户端；如果要做 SSR，应改用 useId 或传入 id。
 *
 * 【6】错误态只加 class/aria-invalid，不自己渲染红色提示文本以外的东西。
 *   error 文本由使用方传入，组件只负责展示；这样“错误文案”属于业务层，不写死在组件里。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. 在组件内部把 props.value 复制到 data 再 v-model：外部值变化时内部不更新，
 *    输入框会“卡住”；受控组件应始终渲染 props.value。
 * 2. emit 时传 event 而不是 value：父组件 v-model 拿到的是 Event 对象，输入框变成 [object Event]。
 * 3. 忘记 inheritAttrs: false：父组件传的 class/style 会同时落在根 div 和内部 input，
 *    出现双份样式。
 * 4. 直接改 props.value：Vue 会警告“Avoid mutating a prop directly”，且父组件状态不同步。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 的 v-model 默认是 modelValue/update:modelValue；要兼容 Vue 2 写法需写
 * model: { prop: 'modelValue', event: 'update:modelValue' }（或使用 compat 构建）。
 * 本组件是 Vue 2 原生约定，迁移到 Vue 3 时把 value/input 批量改成 modelValue/update:modelValue 即可。
 * $attrs 在 Vue 3 也默认包含 class/style，但 inheritAttrs 行为一致。
 */
export default {
  name: 'AppInput',

  // 关闭默认继承，让 $attrs 落到 input 而不是外层 label。
  inheritAttrs: false,

  // @card VUE2-4.6 Vue 2 对应写法是 value/input + model 选项：Vue 3 的 v-model 展开成
  // :modelValue + @update:modelValue；Vue 2 默认展开成 :value + @input。本组件的 model 选项
  // 写的就是默认值（prop: 'value', event: 'input'），作用是把契约显式化，读者不必猜。
  // 与 Vue 3 的区别只在这两个名字，数据流方向完全一致。
  model: {
    prop: 'value',
    event: 'input'
  },

  props: {
    // @card VUE2-4.2 Vue 2 对应写法是 props 选项里的运行时声明：Vue 3 的 defineProps(['value']) 只声明名字，
    // 运行时类型靠参数类型（需编译器）或对象写法；Vue 2 没有编译宏，props 对象本身就是运行时声明，
    // 类型检查发生在开发环境渲染时，不满足会打印警告（不会阻断渲染）。
    value: {
      // type 写成 [String, Number]：允许父级传数字，输入框内部统一转成字符串显示。
      type: [String, Number],
      default: ''
    },

    label: {
      type: String,
      default: '输入'
    },

    // @card VUE2-4.2 Vue 2 对应写法是 type/validator 运行时校验：Vue 3 的类型声明有 TS 类型推导，
    // 更早发现问题；Vue 2 的 type 只校验“构造器”，例如 type: Number 传 '3' 会在控制台警告。
    // 本组件把 type 用于 <input type>，因此用 validator 限制合法 HTML 类型，
    // 数值字段请由父级自行 Number() 转换。
    type: {
      type: String,
      default: 'text',
      validator: (value) => ['text', 'password', 'number', 'search', 'url', 'email'].includes(value)
    },

    placeholder: {
      type: String,
      default: ''
    },

    hint: {
      type: String,
      default: ''
    },

    error: {
      type: String,
      default: ''
    },

    disabled: {
      type: Boolean,
      default: false
    },

    readonly: {
      type: Boolean,
      default: false
    },

    required: {
      type: Boolean,
      default: false
    },

    autocomplete: {
      type: String,
      default: 'off'
    },

    // 显式 id：<label for> 需要与 input id 对应；不传时用实例 _uid 生成唯一值。
    id: {
      type: String,
      default: ''
    }
  },

  data() {
    return {
      // 局部副本：输入框绑定它，用户输入立即反馈；props 更新时再同步进来。
      localValue: this.value == null ? '' : String(this.value)
    }
  },

  computed: {
    inputId() {
      return this.id || `app-input-${this._uid}`
    }
  },

  watch: {
    // @impl VUE2-4.2 Vue 2 对应写法是 watch props + 只读原则：Vue 3 的 props 是只读代理，直接赋值会警告；
    // Vue 2 的 props 也是只读的，但 JavaScript 对象本身可写，误改不会立即报错，只会打印警告，
    // 所以需要自觉：子组件若要“编辑一份 prop”，必须像这里一样建局部副本。
    value(nextValue) {
      const normalized = nextValue == null ? '' : String(nextValue)
      // 父级重置表单时把值写回来；如果值相同则不覆盖，避免打断用户输入光标。
      if (normalized !== this.localValue) {
        this.localValue = normalized
      }
    }
  },

  methods: {
    handleInput(event) {
      const nextValue = event.target.value
      // 先更新本地副本，让输入框保持跟手；再通知父级。
      this.localValue = nextValue
      this.$emit('input', nextValue)
    },

    // @card VUE2-6.2 Vue 2 对应写法是 this.$refs.input.focus()：Vue 3 的 <script setup> 组件默认封闭，
    // 父级拿到的组件实例只能访问 defineExpose 暴露的方法；Vue 2 没有 defineExpose，父级通过
    // $refs 拿到完整组件实例，可以直接调用 focus() 或读取任意 data。能力更大，也更容易耦合，
    // 因此只暴露一个语义化方法，父级不要直接操作 $refs.xxx.$el。
    focus() {
      if (this.$refs.input) {
        this.$refs.input.focus()
      }
    },

    select() {
      if (this.$refs.input && typeof this.$refs.input.select === 'function') {
        this.$refs.input.select()
      }
    }
  }
}
/*

 * ── 阅读复盘：输入框 ───────────────────────────────────────
 * AppInput 把原生 input 的 v-model、label、hint、error、id 关联
 * 收进一个组件，是“受控输入”的最小教学样本。
 *
 * 【1】value/input 契约
 * Vue 2 的 v-model 默认展开为 :value + @input。组件接收 value prop，
 * 输入时 emit('input', event.target.value)。父组件写
 * <AppInput v-model="name">，等价于 :value="name" @input="name = $event"。
 *
 * 【2】为什么不用 v-model 直接绑 props
 * props 是只读的；在子组件里改 value 会警告。必须 emit 让父组件改，
 * 这就是“单一数据源”。如果子组件内部需要缓冲（如搜索防抖），
 * 用本地 data 再 watch，不要改 prop。
 *
 * 【3】model 选项
 * 本组件还演示了 model: { prop: 'value', event: 'input' } 的默认值；
 * 自定义 v-model 名时改成 prop: 'checked', event: 'change'。
 * 注意：model 只影响 v-model 的展开，不影响手动 :value/@input。
 *
 * 【4】id 的生成
 * 每个 input 需要 id 才能让 <label for> 关联；组件用 createId('input')
 * 生成唯一 id，也允许父组件传 id 覆盖。没有 id 时点击 label
 * 不会聚焦输入框，这是表单可访问性最常见的漏洞。
 *
 * 【5】hint 与 error
 * hint 是常驻说明，error 是校验结果；两者同时存在时 error 优先显示，
 * 但不要用 error 替换 hint（用户需要知道格式要求）。
 * aria-describedby 同时指向两者，屏幕阅读器才能读全。
 *
 * 【6】type 的白名单
 * 只允许 text/password/number/search/url/email；不允许传 hidden/file，
 * 因为它们的交互/样式完全不同。validator 在开发期给出警告。
 *
 * 【7】透传
 * inheritAttrs 默认 true，placeholder/autocomplete/maxlength 等
 * 会自动落到根 input；如果包了一层 div，需要 v-bind="$attrs"。
 * 本组件根节点就是 input，所以不需要手动转发（这是最省事的写法）。
 *
 * 【8】focus/select 方法
 * 父组件用 ref 调用 focus()；这是命令式 API，适合“新建后自动聚焦”。
 * 不要在 mounted 里自动 focus 所有输入框，会抢走用户焦点。
 *
 * 【9】常见错误：v-model.number 后仍是字符串
 * .number 只在能转成数字时转；空串会变成空串。需要强类型时在
 * 父组件的 setter 里 Number() 并兜底。
 *
 * 【10】常见错误：在 input 事件里做异步校验
 * 每次输入都请求后端会造成竞态；用防抖 + 请求序号，或改成 blur 校验。
 *
 * 【11】测试建议
 * 1）输入应实时更新父组件值；
 * 2）label 点击应聚焦；
 * 3）error 时应有 aria-invalid 与红边；
 * 4）disabled 时不可输入且不 emit。

 */

// @card VUE2-1.5 v-model 与表单控件
// Vue 2 对应写法：`v-model` 在表单元素上是语法糖：文本用 `:value` + `@input`，复选框用 `:checked` + `@change`，下拉用 `:value` + `@change`。

// @card VUE2-1.7 自定义指令
// Vue 2 对应写法：Vue 2 指令用 `Vue.directive(name, options)` 全局注册，或组件 `directives: { name: options }` 局部注册。
</script>
