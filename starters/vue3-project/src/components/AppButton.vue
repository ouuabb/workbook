<template>
  <button
    class="app-button"
    :class="[`app-button--${variant}`, `app-button--${size}`, { 'is-block': block, 'is-busy': busy }]"
    :type="type"
    :disabled="disabled || busy"
    v-bind="$attrs"
  >
  <!--
    @impl VUE3-7.3.5 这里实现了 inheritAttrs 与 v-bind="$attrs"：脚本里用 defineOptions
    关闭了自动继承，所以父组件传下来的 title/aria-label/@click 等属性不会自己落到根元素，
    必须在这里显式 `v-bind="$attrs"` 才能绑定到 <button> 上。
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

/**
 * @impl VUE3-1.2.3 这里实现了 script setup 的组件名与 defineOptions：
 * script setup 默认用文件名推断组件名（AppButton），这里显式命名，顺带设置 inheritAttrs: false。
 * defineOptions 是编译期宏，不需要 import，也不会出现在运行时代码里。
 */
defineOptions({
  name: 'AppButton',
  inheritAttrs: false,
})

/**
 * @impl VUE3-7.1.1 这里实现了 props 是什么：variant/size/disabled 都是父组件传入的只读输入，
 * 子组件只读取它们来拼 class 与 disabled 状态，不拥有这些数据。
 */
const props = defineProps({
  /**
   * @impl VUE3-7.1.5 这里实现了 props 的默认值与必填：
   * - default 给缺省值：不传 variant 时是 primary；
   * - 对象/数组默认值必须用函数返回（见 KeyValueEditor 的 `default: () => []`），否则实例间共享引用；
   * - required 用于必须传的项：这里 label 不传也能用（插槽优先），所以保持可选；
   *   若改成 `required: true`，漏传时浏览器控制台会给出 [Vue warn]。
   */
  variant: { type: String, default: 'primary' },
  size: { type: String, default: 'md' },
  type: { type: String, default: 'button' },
  label: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
  block: { type: Boolean, default: false },
})

// 仅用于开发期排查「我传的 variant 拼错了」：取值不在白名单时提示一次。
if (import.meta.env.DEV) {
  const allowed = ['primary', 'ghost', 'danger', 'quiet']
  if (!allowed.includes(props.variant)) {
    console.warn(`[AppButton] variant="${props.variant}" 不在 ${allowed.join(' / ')} 之内`)
  }
}
</script>
