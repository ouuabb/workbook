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

  // inheritAttrs:false 的用处（本节为知识说明，不计入 TODO 卡片）：Vue 3 的组件默认把“非 prop 属性”
  // 自动挂到根元素（fallthrough），可用 inheritAttrs: false 关闭并手动 v-bind="$attrs"；
  // Vue 2 的默认行为相同，选项名也一样。关闭自动继承的原因通常是：根元素不是真正该接收属性的元素
  // （例如根是 wrapper），或需要把属性分别转发到多个子元素（本组件把 attrs 给 button，
  // 把 class/style 交给 :class 计算）。Vue 2 还要用 this.$listeners 取原生监听（见模板 v-on="$listeners"）。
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
    // 多单词事件必须用 kebab-case（如 @request-sent）。Vue 3 用 defineEmits 声明事件，父级写法相同。
    //
    // TODO [阶段 8 · 组件通信] @todo VUE2-1.6
    // 目标：点击按钮时通过 $emit 把自定义事件 pressed 发给父组件，并带上原生事件对象
    // 输入：浏览器 click 事件；父级 <AppButton @pressed="save"> 监听
    // 输出：handleClick 触发一次 this.$emit('pressed', event)；禁用/加载中时不发出
    // 验收：给按钮加 @pressed="handler"，点击后 handler 收到 event 且只执行一次；点击 disabled 按钮无事件
    // 提示：自定义事件不会冒泡，也不等于原生 click；父级监听要写在组件标签上；不要同时 emit('click') 和透传 click
    // 占位：方法体为空，按钮点击没有任何反馈（阻止默认提交的 type="button" 仍然生效）。
    handleClick(event) {
      void event
    }
  }
}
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

<!--
  @card VUE2-1.7 自定义指令：Vue 2 用 Vue.directive('focus', { inserted(el) { el.focus() } }) 注册，模板写 v-focus。
  指令钩子绑定/更新的是原生 DOM，拿不到组件实例；需要组件能力时改用 ref（见 VUE2-6.2）。
-->
