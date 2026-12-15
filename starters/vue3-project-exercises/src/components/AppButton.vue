<template>
  <button
    class="app-button"
    :class="[`app-button--${variant}`, `app-button--${size}`, { 'is-block': block, 'is-busy': busy }]"
    :type="type"
    :disabled="disabled || busy"
  >
  <!--
    TODO [阶段 8 · 组件通信] @todo VUE3-7.3.5
    目标：关闭 inheritAttrs 后用 v-bind="$attrs" 手动透传未声明的属性
    输入：父组件写在 <AppButton> 上、没有被 props 声明的 title / aria-label / @click
    输出：这些属性全部合并到根 <button> 上
    验收：<AppButton title="删除" @click="remove"> 的 title 出现在按钮元素上，点击能触发 remove
    提示：两步——defineOptions({ inheritAttrs: false }) + <button v-bind="$attrs">
    占位：没有关闭 inheritAttrs，也没写 v-bind="$attrs"，现在靠默认继承工作。
  -->

    <span v-if="busy" class="app-button__spinner" aria-hidden="true">◌</span>
    <slot>{{ label }}</slot>
  </button>
</template>

<script setup>
/**
 * 本文件教什么：
 *   1. props 是父组件传给子组件的只读输入，子组件通过 defineProps 声明接收。
 *   2. props 的类型、必填与默认值：default 提供缺省值，required 强制父组件传。
 *   3. defineOptions 在 script setup 里设置组件名与 inheritAttrs。
 *   4. 关闭 inheritAttrs 后如何用 v-bind="$attrs" 手动透传未声明的属性。
 * API / 语法最小用法：
 *   ```vue
 *   <AppButton variant="danger" size="sm" @click="remove">删除</AppButton>
 *   ```
 * 在数据流里起什么作用：
 *   纯输入型叶子组件。它不知道业务，只把 variant/size 翻译成 class，把用户的点击
 *   通过 $attrs 里的原生监听器交回父组件。
 * 常见错误：
 *   1. 子组件里写 `props.variant = 'danger'` → props 只读，控制台会警告且不生效。
 *   2. 关闭 inheritAttrs 却忘记 v-bind="$attrs" → class、disabled、aria-* 全部丢失。
 *   3. `default: {}` 给对象/数组 → 所有实例共享同一个引用；必须写成 `default: () => ({})`。
 *   4. 想改样式变体却传 style 覆盖 → 变体应该走 variant 这类语义属性，样式集中在一处。
 * 相关文件：
 *   src/styles.css（.app-button 基础样式与变体）、src/views/*.vue（使用方）、
 *   src/components/AppInput.vue（props/emit 的另一种用法）。
 * 阅读顺序：
 *   AppButton.vue → AppInput.vue → KeyValueEditor.vue（props 与 emit 进阶）。
 */

// ---------------------------------------------------------------------------
// 本文件保留实现的知识卡（对照参考版阅读）
// @card VUE3-1.2.3 — defineOptions 是编译期宏，用来在 script setup 里设置组件名与 inheritAttrs
// @card VUE3-7.1.1 — props 是父组件传入的只读输入，子组件只读不写
// ---------------------------------------------------------------------------
// 组件名：script setup 默认按文件名推断，这里显式声明，便于 devtools 里辨认。
defineOptions({
  name: 'AppButton',
})

// TODO [阶段 8 · 组件通信] @todo VUE3-7.1.5
// 目标：为 AppButton 的 props 补全类型、默认值，并理解 required 与「对象默认值要写成函数」
// 输入：父组件的 variant / size / disabled / busy / block，常常一个都不传
// 输出：props 缺省值（primary / md / false…），按钮因此总有稳定的外观
// 验收：<AppButton>确定</AppButton> 用默认主按钮样式；variant="danger" 变红；disabled 不可点
// 提示：default: {} 会共享引用，必须 default: () => ({})；required 用于必须传的 prop
//
// 占位实现：只保留 type（防止按钮在表单里变成 submit），其余变体样式暂时不生效。
const props = defineProps({
  type: { type: String, default: 'button' },
  label: { type: String, default: '' },
})

</script>
