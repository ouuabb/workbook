<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 【本文件在教什么】
 * 一个“能当原生 input 用”的包装组件怎么搭起来，三件事一次讲完：
 * 1. 组件上的 v-model 到底是什么：`v-model="x"` 展开成 `:model-value="x"` + `@update:model-value="x = $event"`。
 * 2. props 是只读的，子组件不能改父组件的数据；想“写”回去，用可写 computed 把 emit 包装成 setter。
 * 3. $attrs / inheritAttrs 与模板 ref / defineExpose：把父组件塞进来的占位提示、禁用状态、以及 focus() 方法接到真实 DOM 上。
 *
 * 【API 最小用法】
 *   // 父组件
 *   <AppInput v-model="url" ref="urlInput" placeholder="https://..." />
 *   urlInput.value.focus()           // 调用子组件 defineExpose 出来的方法
 *
 *   // 子组件
 *   const props = defineProps({ modelValue: { type: [String, Number], default: '' } })
 *   const emit = defineEmits(['update:modelValue'])
 *   const value = computed({ get: () => props.modelValue, set: (next) => emit('update:modelValue', next) })
 *   <input v-model="value" />        // 组件内部的 v-model 仍然可用，但数据实际落在父组件
 *
 * 【在本项目的数据流】
 *   HomeView.vue 的 `draft.url`（reactive 的字段）
 *     → <AppInput v-model="url" />（HomeView 用 toRefs 拆出了 url 这个 ref）
 *     → 本组件 props.modelValue
 *     → 可写 computed 的 get
 *     → 原生 input 的 value
 *   用户按键 → input 触发原生 input 事件 → 可写 computed 的 set → emit('update:modelValue', 新值)
 *     → 父组件把新值写回 draft.url → 触发重渲染；URL 输入框、resolvedUrl 计算属性随之更新。
 *   另外两处使用：KeyValueEditor 用 `:model-value` + `@update:model-value` 的完整写法（因为要额外传 index），
 *   CollectionsView / EnvironmentsView 则直接用 v-model。
 *
 * 【常见错误】
 *   1. 子组件里写 `props.modelValue = x`：会警告 “Avoid mutating a prop directly”，且父组件数据没变（下次重渲染又变回去）。
 *   2. 忘了声明 `update:modelValue` 这个 emit：v-model 在父组件上看起来正常，但输入没反应——事件名必须一字不差。
 *   3. 用了 `v-model:value` 却没改 emit 名：Vue 3 组件默认 v-model 绑定的是 modelValue；自定义参数（如 v-model:rows）对应 `update:rows`。
 *   4. 不写 inheritAttrs: false：placeholder、type 等属性会被自动加到根元素上，`v-bind="$attrs"` 再绑一次，属性重复且难以控制落点。
 *   5. 在 setup 里立刻 `input.value.focus()`：组件还没挂载，模板 ref 是 null；要放到 onMounted 或父组件的 onMounted 之后。
 *   6. defineExpose 漏写：父组件 `ref.value.focus()` 得到 undefined，控制台报 “focus is not a function”。
 *
 * 【阅读顺序】
 *   先读本文件（v-model 与 $attrs 的正面例子）→ 02-workbench/HomeView.vue 看它怎么被使用（urlInput / v-model）
 *   → 02-workbench/KeyValueEditor.vue 看“不用 v-model 语法糖”的等价写法 → 08-settings/OptionsApiChild.vue 看 Options API 里 $refs 的旧写法。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 *   - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 *   - [Vue 3 的 ref 如何获取 DOM 与组件实例](https://cordis.234.wiki/notes/ac92f87e-ef37-4a94-a8e5-fa564970bec6)
 *   - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 */

import { computed, ref } from 'vue'

// 关键一行：关闭“未声明属性自动加到根元素”的默认行为，改由下面模板里的 v-bind="$attrs" 手动决定落点。
// 本例根元素本身就是 <input>，看起来闭不关闭都一样；但一旦以后根元素换成 div，这个开关决定属性落在哪。
defineOptions({ inheritAttrs: false })

// modelValue 是组件 v-model 的默认 prop 名；类型写成数组表示 String 或 Number 都可以。
// default: '' 让父组件不传时输入框也不会变成 undefined。
const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: '',
  },
})

// 声明一个事件：'update:modelValue'。名字里的冒号是 v-model 约定的语法（v-model:xxx 对应 update:xxx）。
const emit = defineEmits(['update:modelValue'])
// 模板 ref：变量名必须和模板里的 ref="input" 完全一致，挂载后才会拿到真实 DOM。
const input = ref(null)

// 这里用“可写 computed”把 v-model 拆成两半：
// 读的时候，把父组件传进来的 modelValue 当作值；
// 写的时候，不直接改 props（props 是只读的），而是 emit 一个更新事件。
// 所以模板里可以继续写 v-model="value"，但真正的数据仍然在父组件。
// 补充：computed 的 setter 只在模板里给 value 赋值时触发，脚本里直接读 value.value 不会触发。
const value = computed({
  get: () => props.modelValue,
  set: (next) => emit('update:modelValue', next),
})

// 父组件可以通过模板 ref 拿到这个组件，再调用 focus。
// defineExpose 是 <script setup> 组件暴露方法的显式边界。
// 不加 defineExpose 时，<script setup> 组件默认“全封闭”，父组件的 ref 拿到的是一个空对象。
defineExpose({
  focus() {
    // ?. 可选链：组件已卸载或还没挂载时 input.value 是 null，加问号避免抛错。
    input.value?.focus()
  },
})
</script>

<template>
  <!-- v-bind="$attrs" 把 placeholder、aria-label、type 等原样透传给 input。 -->
  <!-- :keyup.enter 之类的原生事件监听也会以 attrs 的形式落到这个 input 上（例如 HomeView 的 @keyup.enter）。 -->
  <input ref="input" v-bind="$attrs" v-model="value" class="input" />
</template>
