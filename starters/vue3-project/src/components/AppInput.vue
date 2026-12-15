<template>
  <input
    class="app-input"
    :class="{ 'is-invalid': invalid, 'app-input--mono': mono }"
    :type="type"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :autocomplete="autocomplete"
    @input="handleInput"
    @keydown="handleKeydown"
  />
</template>

<script setup>
// 根元素就是原生 <input>，所以没有在 props 里声明的属性（autofocus、aria-label、inputmode、
// @keyup.enter 监听器……）会由默认的 inheritAttrs 行为自动合并到这个元素上。
// 根模板不要放同级注释：开发环境保留注释时会被当成多根 Fragment，父组件拿到的 $el 会是注释节点。
/**
 * 本文件教什么：
 *   1. defineProps 的运行时声明：类型、默认值、Boolean 简写。
 *   2. 为什么不用 defineProps 的类型声明（TS 字面量）—— 本项目是纯 JS。
 *   3. props 只读：输入框的「当前值」由父组件持有，子组件通过 emit 请求修改。
 *   4. defineEmits 的写法与运行时校验：事件也是契约的一部分。
 * API / 语法最小用法：
 *   ```vue
 *   <AppInput v-model="draft.url" placeholder="https://httpbin.org/get" @enter="send" />
 *   ```
 * 在数据流里起什么作用：
 *   表单里所有单行输入的统一入口：只在「原生事件 → 语义事件」这一层做转换，
 *   值本身始终存在父组件的草稿对象里（单一数据源）。
 * 常见错误：
 *   1. 子组件把 `props.modelValue = 新值` 直接改掉 → props 只读，只会有告警。
 *   2. 用 `:value="modelValue"` 却忘记监听 input 事件 → 输入框看起来可以打字，但状态永远不变。
 *   3. 写 `defineEmits(['update:modelValue'])` 却 emit 成 `update:modelvalue` → 大小写不同，v-model 不生效。
 *   4. 在 `@input` 里写 `v-model` 再用 `:value` → 两套绑定互相覆盖。
 * 相关文件：
 *   src/components/AppButton.vue（props 的另一种用法）、src/views/RequestDetailView.vue（使用 v-model）、
 *   src/views/EnvironmentsView.vue（监听 update:model-value 的大小写示例）。
 * 阅读顺序：
 *   AppButton.vue → AppInput.vue → KeyValueEditor.vue。
 */

/**
 * @impl VUE3-7.1.2 这里实现了 defineProps 的运行时声明：用对象写法声明每个 prop 的
 * 类型、默认值与是否必填。它在运行时就是 options 里的 props，所以类型写错时
 * 控制台会打印 [Vue warn]: Invalid prop，适合没有 TS 的项目。
 *
 * @impl VUE3-7.1.3 这里引用了 defineProps 的类型声明（仅 TS 可用）：写法是
 * `defineProps<{ modelValue: string; type?: string }>()`，由编译器生成等价的运行时声明。
 * 本项目禁用 TypeScript，所以不采用该写法；要知道的是「类型声明不会带来运行时校验」，
 * 与上面对象写法并不冲突，二者可以只选一个。
 */
const props = defineProps({
  // 组件上的 v-model 展开后的接收端：v-model="x" 等价于 :model-value="x"。
  modelValue: { type: [String, Number], default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
  // invalid 由父组件根据校验结果传入，输入框只负责显示红框。
  invalid: { type: Boolean, default: false },
  // mono：URL、变量值这类内容用等宽字体，便于看清 {{ }}。
  mono: { type: Boolean, default: false },
  autocomplete: { type: String, default: 'off' },
})

/**
 * @impl VUE3-7.2.2 这里实现了 defineEmits 的写法：可以传事件名数组，
 * 也可以传对象并给每个事件一个校验函数（运行时校验，校验失败只在开发环境告警）。
 * 返回值 emit 是唯一的派发入口，事件名用 camelCase。
 */
const emit = defineEmits({
  // 校验函数返回 false 时开发环境会告警，但事件仍会派发。
  'update:modelValue': (value) => typeof value === 'string',
  enter: (value) => typeof value === 'string',
})

/**
 * @impl VUE3-7.1.4 这里实现了「props 是只读的」：输入事件发生时，我们不写
 * props.modelValue，而是 emit('update:modelValue', 新值)，由父组件的 v-model 去更新源数据。
 * 单向数据流保证「值从哪来、被谁改」始终可追溯。
 */
function handleInput(event) {
  emit('update:modelValue', event.target.value)
}

// 把回车这种常用交互收敛成语义事件，父组件就不用各自判断 event.key。
function handleKeydown(event) {
  if (event.key === 'Enter') emit('enter', event.target.value)
}

// props 在模板之外被显式引用一次，避免「声明了但没用」的误解（禁用原因见 invalid）。
void props
</script>
