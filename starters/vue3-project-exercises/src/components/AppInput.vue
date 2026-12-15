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

// TODO [阶段 4 · 请求编辑与表单] @todo VUE3-7.1.2
// 目标：用对象写法声明 AppInput 的全部 props（类型、默认值、Boolean 简写）
// 输入：父组件传的 v-model、type、placeholder、invalid、mono、disabled、autocomplete
// 输出：props 对象；没有声明的属性进 $attrs，再由根 <input> 自动继承
// 验收：<AppInput v-model="draft.url" mono placeholder="https://httpbin.org/get" /> 正常显示，控制台无 Invalid prop
// 提示：v-model 在子组件这侧是 modelValue；对象/数组默认值要写成函数
//
// 占位实现：只声明 v-model 的接收端，其余属性暂时靠 $attrs 落到根元素（页面仍可输入）。
const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
})

// TODO [阶段 4 · 请求编辑与表单] @todo VUE3-7.3.3
// 目标：让「没在 props 里声明的属性」（autofocus、aria-label、inputmode、@keyup.enter）落到内部 <input> 上
// 输入：父组件写在 <AppInput> 上的非 prop 属性与监听器，Vue 会把它们收进 $attrs
// 输出：$attrs 被显式转发到内部 input（v-bind="$attrs"），或去掉 inheritAttrs: false 让根元素自动继承
// 验收：<AppInput autofocus aria-label="请求地址" /> 打开页面时输入框自动聚焦、读屏能念出标签；@keyup.enter 能触发
// 提示：$attrs 是「没声明成 props 的属性 + 监听器」的大杂烩；一旦 inheritAttrs: false，就必须自己 v-bind 出去
// 占位实现：关掉自动继承又没有手动转发，这些属性目前会丢（页面仍可输入）。
defineOptions({ inheritAttrs: false })

// TODO [阶段 4 · 请求编辑与表单] @todo VUE3-7.2.2
// 目标：用对象写法声明 update:modelValue 与 enter，并给每个事件加运行时校验函数
// 输入：父组件的 v-model 展开与 @enter 监听
// 输出：emit；校验失败只在开发环境告警，事件仍会派发
// 验收：输入触发 update:modelValue；回车触发 enter；大小写写错时 v-model 不更新（便于观察）
// 提示：事件名用 camelCase；数组写法也能跑，但对象写法才表达了「事件也是契约」
//
// 占位实现：只声明事件名，还没有校验函数。
const emit = defineEmits([])

// TODO [阶段 4 · 请求编辑与表单] @todo VUE3-7.1.4
// 目标：把原生 input / keydown 事件翻译成语义事件，保持 props 只读
// 输入：event.target.value（原生事件对象）
// 输出：emit('update:modelValue', 值)；按回车时 emit('enter', 值)
// 验收：输入后父组件草稿同步更新；在 URL 输入框回车直接发送；子组件从不写 props
// 提示：不要写 props.modelValue = 值；回车判断用 event.key === 'Enter'
//
// 占位实现：什么也不派发——能打字，但父组件的值不会变。
function handleInput() {}

function handleKeydown() {}

// ---------------------------------------------------------------------------
// 本文件保留实现的知识卡（对照参考版阅读）
// @card VUE3-7.1.3 — defineProps 的类型声明（仅 TS）会编译成等价的运行时声明；本项目是纯 JS，用对象写法
// ---------------------------------------------------------------------------
// props 在模板之外被显式引用一次，避免「声明了但没用」的误解（禁用原因见 invalid）。
void props
</script>
