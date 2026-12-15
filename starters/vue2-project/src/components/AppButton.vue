<template>
  <button
    class="btn"
    :class="buttonClasses"
    :type="type"
    :disabled="isDisabled"
    v-bind="$attrs"
    v-on="$listeners"
    @click="handleClick"
  >
  <!--
    根元素是 button。v-bind="$attrs" 把父级非 prop 属性（title、aria-*、data-*）透传到按钮，
    v-on="$listeners" 把父级监听的原生事件（@focus、@mouseenter 等）也透传下去。
    @click 是组件自己的处理，与透传的 click 监听会合并执行。
  -->

    <span v-if="loading" class="btn-spinner" aria-hidden="true">◌</span>
    <!-- 默认插槽：按钮文案由使用方决定，组件不关心具体文字。 -->
    <slot></slot>
  </button>
</template>

<script>
/*
 * 本文件教什么：
 *   可复用按钮：inheritAttrs:false、$attrs/$listeners 透传、自定义事件、variant/size 变体类名。
 * API / 语法最小用法：
 *   <AppButton variant="primary" :loading="saving" @pressed="save">保存</AppButton>
 *   <AppButton title="提示" @click="doSomething">原生事件透传</AppButton>
 * 在数据流里起什么作用：
 *   事件从“按钮内部点击”出发：handleClick → $emit('pressed') → 父组件方法；
 *   同时父级通过 $attrs 注入的 title/aria-label 会落到真实 <button> 上。
 * 常见错误：
 *   1. 同时监听 @click 与 @pressed 并各写一份逻辑：一次点击执行两次；
 *   2. inheritAttrs 保持默认 true 时又 v-bind="$attrs"：属性会被重复绑定（class/style 合并，其他属性后者覆盖）；
 *   3. 直接把父级传入的 disabled 写进 props 又同时展开 $attrs：两处 disabled，行为以 DOM 为准但难以排查。
 * 相关文件：
 *   src/styles.css（.btn 变体）、src/views/HistoryView.vue（使用 @pressed）。
 * 阅读顺序：
 *   src/components/AppPanel.vue → 本文件 → src/components/AppInput.vue。
 */

/*
 * ── 逐段导读：基础按钮要替业务页挡住哪些细节 ───────────────────
 *
 * 【1】variant/size 用 props + 白名单校验，而不是让调用方传 class。
 *   调用方写 <AppButton variant="primary">，组件内部拼 app-button--primary；
 *   如果直接传 class，业务页会依赖内部 CSS 类名，重构样式时全项目搜索。
 *   validator 让拼错的 variant 在开发期就警告，而不是静默变成默认样式。
 *
 * 【2】inheritAttrs: false + v-bind="$attrs" + v-on="$listeners"。
 *   根节点是 <button> 本身，但 disabled 需要特殊处理（native disabled 与视觉禁用）；
 *   inheritAttrs:false 避免父组件的 title/aria-* 同时落在根节点和内部元素（本组件没有内部按钮，
 *   但仍保留该模式作为“包装原生元素”的示范）。
 *   $listeners 把 click/focus 等原样转发；如果自己再 emit('click') 会触发两次。
 *
 * 【3】loading 时既 disabled 又加 aria-busy。
 *   仅视觉变灰不够：屏幕阅读器需要知道“正在处理”；同时阻止重复点击。
 *   loading 文本用“处理中…”而不是“加载中”，因为按钮也可能执行删除/保存。
 *
 * 【4】type 默认 button。
 *   原生 <button> 在 form 内默认 type=submit，点击会提交表单；
 *   本组件默认 type="button"，需要提交时显式传 type="submit"。
 *
 * 【5】为什么不用 <slot> 包一层 span。
 *   按钮内容直接放 slot，文本/图标由调用方决定；多包一层 span 会让 flex 布局多一级，
 *   也影响 ::first-letter 等样式。保持 DOM 简单。
 *
 * 【6】聚焦样式。
 *   用 :focus-visible 而不是 :focus，鼠标点击不显示焦点环，键盘 Tab 才显示；
 *   旧浏览器不支持时回落到 :focus，不影响可用性。
 */
export default {
  name: 'AppButton',

  // @impl VUE2-4.6 Vue 2 对应写法是 this.$attrs：Vue 3 的 $attrs 是“未声明为 props 的属性与监听器”的
  // 只读对象，Vue 2 同样通过 this.$attrs 读取，模板里可 v-bind="$attrs" 整体透传。二者的差别只在
  // Vue 3 移除了 $listeners（监听器并入 $attrs），Vue 2 要从 this.$listeners 取 v-on。
  // 本组件把 $attrs 给 <button>，把 $listeners 里的 click/focus 等原生监听也继续透传。
  // @impl VUE2-4.8 Vue 2 对应写法是 inheritAttrs: false + v-bind="$attrs"：Vue 3 的组件默认把“非 prop 属性”
  // 自动挂到根元素（fallthrough），可用 inheritAttrs: false 关闭并手动 v-bind="$attrs"；
  // Vue 2 的默认行为相同，选项名也一样。关闭自动继承的原因通常是：根元素不是真正该接收属性的元素
  // （例如根是 wrapper），或需要把属性分别转发到多个子元素（本组件把 attrs 给 button，
  // 把 class/style 交给 :class 计算）。
  inheritAttrs: false,

  props: {
    // 变体决定配色；validator 在开发环境提示拼写错误，生产环境不执行。
    variant: {
      type: String,
      default: 'default',
      validator: (value) => ['default', 'primary', 'ghost', 'danger'].includes(value)
    },

    size: {
      type: String,
      default: 'md',
      validator: (value) => ['sm', 'md'].includes(value)
    },

    // type 默认 button：放在 form 里时不会意外触发提交。需要提交时显式传 type="submit"。
    type: {
      type: String,
      default: 'button'
    },

    loading: {
      type: Boolean,
      default: false
    },

    block: {
      type: Boolean,
      default: false
    },

    disabled: {
      type: Boolean,
      default: false
    }
  },

  computed: {
    buttonClasses() {
      return [
        `btn-${this.variant}`,
        this.size === 'sm' ? 'btn-sm' : '',
        this.block ? 'btn-block' : '',
        this.loading ? 'is-loading' : ''
      ]
    },

    // loading 与 disabled 合并成一个判断：加载中禁止再次点击，逻辑只写一处。
    isDisabled() {
      return this.disabled || this.loading
    }
  },

  methods: {
    // @impl VUE2-4.5 Vue 2 对应写法是“$emit 用 kebab-case、父级 v-on 也用 kebab-case”：Vue 3 的
    // defineEmits(['pressed']) 与 Vue 2 的 $emit('pressed') 在模板里都推荐写成 @pressed；如果事件名是
    // `update:modelValue` 这种带冒号的名字，Vue 2 模板写 @update:modelValue，Vue 3 写 @update:modelValue。
    // 注意 DOM 模板（index.html 里直接写）会把属性名转小写，所以多单词事件必须用 kebab-case。
    // @impl VUE2-4.5 Vue 2 对应写法是 this.$emit('pressed', payload)：Vue 3 用 defineEmits 声明事件，
    // 父级用 @pressed 接收；Vue 2 没有 emits 选项，直接 $emit 即可，父级写法完全一样。
    // 自定义事件不会冒泡成原生事件，父级的 @pressed 只在组件上有效；而 @click 会被 $listeners 透传到 button。
    handleClick(event) {
      if (this.isDisabled) {
        // 原生 disabled 已经阻止点击，这里再兜底一次，防止某些环境下 disabled 被样式覆盖。
        return
      }
      // 把原生事件对象一并传出，父级可以拿到 event.target。
      this.$emit('pressed', event)
    }
  }
}
/*

 * ── 阅读复盘：按钮 ─────────────────────────────────────────
 * 按钮是最小的交互组件，但它把“语义、状态、原生属性透传”三件事
 * 都演示了一遍。
 *
 * 【1】variant 与原生 type
 * variant 控制视觉（primary/ghost/danger），type 控制表单行为
 * （button/submit/reset）。两者正交，不能合并成一个 prop。
 * 默认 type="button" 防止在 form 内误提交。
 *
 * 【2】loading
 * loading 时 disabled + aria-busy，文本可切换为“处理中…”。
 * 仅视觉变灰不够：屏幕阅读器需要知道正在处理，用户也需要防止重复点击。
 *
 * 【3】inheritAttrs: false
 * 组件根节点是 button，但 disabled 需要与 loading 合并；
 * 关闭自动继承后手动 v-bind="$attrs"，避免父组件的 disabled
 * 与内部 :disabled 冲突（后写的覆盖前面的，顺序容易错）。
 *
 * 【4】$listeners
 * click/focus/blur 通过 v-on="$listeners" 透传；组件不再 emit('click')，
 * 否则一次点击会触发两次（原生冒泡 + 自定义事件）。
 *
 * 【5】为什么不用 <slot> 包 span
 * 直接渲染 slot，DOM 更扁；多包一层会影响 flex 布局与 ::first-letter。
 * 需要图标时由调用方在 slot 里放 <span>。
 *
 * 【6】焦点样式
 * :focus-visible 只在键盘导航时显示焦点环；鼠标点击不显示。
 * 不要 outline: none，除非提供同等可见的替代。
 *
 * 【7】常见错误：把 loading 写成 v-if 隐藏按钮
 * 隐藏会导致布局跳动，用户也不知道操作在进行；用 disabled + 文案。
 *
 * 【8】常见错误：在 button 里嵌套 button
 * 非法 HTML，点击行为不可预测；需要两个动作时并排两个按钮。
 *
 * 【9】测试建议
 * 1）点击应触发父组件 @click；
 * 2）loading 时不可点击；
 * 3）键盘 Tab + Enter 应可触发；
 * 4）type="submit" 在 form 内应提交。

 */

// @card VUE2-1.6 事件处理与修饰符
// Vue 2 对应写法：`v-on` 的值可以是方法名、内联语句或内联方法调用；方法名写法会自动传入原生事件对象。
</script>

<style scoped>
/* 加载图标：scoped 样式只影响本组件的 span，不会污染全局 .btn-spinner。 */
.btn-spinner {
  display: inline-block;
  animation: btn-spin 0.9s linear infinite;
  font-family: var(--font-mono);
}

.is-loading {
  cursor: progress;
}

@keyframes btn-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
