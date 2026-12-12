<template>
  <label class="field" :for="inputId">
    <span class="field-label">
      {{ label }}
      <!-- required 既是 props 校验，也是视觉标记；真正的必填校验留给父级提交时执行。 -->
      <span v-if="required" class="danger-text" aria-hidden="true">*</span>
    </span>

    <!-- TODO [阶段 7 · 环境变量] @todo VUE3-7.3.3
         目标：把父级写在 <AppInput> 上的非 prop 属性（maxlength、data-*、aria-*、autofocus）透传给内部 input
         输入：<AppInput v-model="form.name" data-test="name" maxlength="20" aria-label="名称">
         输出：真实 input 元素上出现这些属性；外层 label 不重复出现
         验收：审查元素能看到 input 上的 maxlength 与 data-test；输入框获得焦点时 autofocus 生效
         提示：inheritAttrs: false 关闭自动继承，再用 v-bind="$attrs" 显式转发；class/style 仍会合并到根节点
         占位：input 上没有 v-bind="$attrs"，父级透传的属性会落到外层 label 上，maxlength 等不生效。 -->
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
  // @card VUE3-7.3.5 Vue 2 用 inheritAttrs: false + v-bind="$attrs" 手动控制“非 prop 属性”落点；
  // 父级监听的原生事件放在 this.$listeners（Vue 3 已把它并入 $attrs）。默认 inheritAttrs: true 时
  // 属性会自动落到根元素，本组件的根是 label，所以必须关掉再转发给内部 input。
  inheritAttrs: false,

  // @card VUE3-7.3.1 Vue 2 对应写法是 value/input + model 选项：Vue 3 的 v-model 展开成
  // :modelValue + @update:modelValue；Vue 2 默认展开成 :value + @input。本组件的 model 选项
  // 写的就是默认值（prop: 'value', event: 'input'），作用是把契约显式化，读者不必猜。
  // 与 Vue 3 的区别只在这两个名字，数据流方向完全一致。
  model: {
    prop: 'value',
    event: 'input'
  },

  props: {
    // @card VUE3-7.1.2 Vue 2 对应写法是 props 选项里的运行时声明：Vue 3 的 defineProps(['value']) 只声明名字，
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

    // TODO [阶段 4 · 请求编辑与表单] @todo VUE3-7.1.3
    // 目标：给 type prop 加 validator，只允许 HTML 支持的输入类型，非法值在开发环境给出警告
    // 输入：父级传 type="text|password|number|search|url|email"
    // 输出：validator 返回布尔；不合法时 Vue 打印 “Invalid prop: custom validator check failed”，但仍按传入值渲染
    // 验收：传 type="foo" 时控制台出现警告、输入框 type 仍为 foo；传合法值无警告
    // 提示：props 校验是运行时检查，不阻断渲染；validator 参数是当前值，返回值必须为 true/false
    // 占位：没有 validator，任何字符串都会被接受且无提示。
    type: {
      type: String,
      default: 'text'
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
    // props 只读：子组件不直接改 this.value，而是把它同步进 localValue 副本。
    // 父级重置表单时把值写回来；如果值相同则不覆盖，避免打断用户输入光标。
    value(nextValue) {
      const normalized = nextValue == null ? '' : String(nextValue)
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

    // TODO [阶段 9 · 生命周期与清理] @todo VUE3-6.1.4
    // 目标：暴露语义化方法 focus()，父级通过组件 ref 调用，而不是直接摸内部 DOM
    // 输入：父级 `this.$refs.nameInput.focus()`；内部 `<input ref="input">`
    // 输出：this.$refs.input.focus() 生效；ref 缺失时安全返回
    // 验收：集合详情“新建请求”后输入框自动聚焦；父级只调 focus()，控制台无 $refs 未定义报错
    // 提示：Vue 2 父级 $refs 拿到的是完整组件实例，可调方法也可读 data——只暴露必要方法，别让外部改内部状态
    // 占位：方法为空，父级调用后没有焦点变化。
    focus() {},

    select() {
      if (this.$refs.input && typeof this.$refs.input.select === 'function') {
        this.$refs.input.select()
      }
    }
  }
}
</script>
