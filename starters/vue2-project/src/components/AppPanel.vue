<template>
  <!-- inheritAttrs 默认为 true：父级写在 <AppPanel> 上的 class/style 会合并到根元素。 -->
  <section class="panel" :class="`tone-${tone}`" v-bind="$attrs">
    <header v-if="hasHeader" class="panel-head">
      <div>
        <!-- 具名插槽 title：父级可以传纯文本，也可以传一段带徽章的 HTML；插槽同时把 title/desc
             作为作用域数据暴露出去，父级可用 v-slot="{ fallback }" 拿到默认标题。 -->
        <h2 class="panel-title">
          <slot name="title" :fallback="title" :desc="desc">{{ title }}</slot>
        </h2>
        <p v-if="desc" class="panel-desc">{{ desc }}</p>
      </div>
      <div class="row">
        <!-- 具名插槽 actions：放置“刷新 / 新建”等头部操作。 -->
        <slot name="actions"></slot>
      </div>
    </header>

    <!-- 默认插槽：面板主体内容。flush 时去掉内边距，适合直接放表格/列表。 -->
    <!-- @impl VUE3-8.1.1 Vue 2 对应写法相同：默认插槽内容在“父组件”作用域编译。Vue 3 与 Vue 2 都遵循
         这条规则——子组件 <slot> 只是占位，插槽里的 {{ message }} 读的是父组件 data，子组件 data 读不到。
         需要子组件数据时，用作用域插槽把值“向上传”（见本文件 title 插槽的 :fallback/:desc）。 -->
    <div class="panel-body" :class="{ flush: flush }">
      <slot></slot>
    </div>

    <!-- 具名插槽 footer：只有父级真的传了内容才渲染，避免空底栏。 -->
    <!-- @impl VUE3-8.1.2 Vue 2 对应写法是 this.$slots：Vue 3 组合式 API 用 useSlots() 拿到插槽对象，
         选项式仍可用 this.$slots；Vue 2 的 this.$slots.footer 在渲染时是 VNode 数组，空插槽为 undefined。
         注意 $slots 不是响应式的“插槽有无”缓存，用它做 v-if 判断在动态增删插槽时仍会随父级重渲染更新。 -->
    <footer v-if="$slots.footer" class="panel-foot">
      <slot name="footer"></slot>
    </footer>
  </section>
</template>

<script>
/*
 * 本文件教什么：
 *   最常用的容器组件：props 声明、默认值、必填校验、默认/具名插槽、$attrs 透传。
 * API / 语法最小用法：
 *   <AppPanel title="历史记录" desc="最近 50 条">
 *     <template #actions><button>清空</button></template>
 *     <p>主体内容</p>
 *   </AppPanel>
 * 在数据流里起什么作用：
 *   它不持有业务数据，只决定“头部/主体/底栏”的布局；数据由父级通过插槽传入，
 *   所以同一份数据可以放在不同面板里复用。props 只用于标题等展示配置。
 * 常见错误：
 *   1. title 未传且没写必填：头部为空但边框还在，看起来像样式 bug（本组件用 hasHeader 兜底）；
 *   2. 插槽内容用了父级作用域外的变量：插槽在父级编译，读不到子组件 data；
 *   3. 把业务数据通过 props 传进面板：面板变成“懂业务”的组件，复用性下降。
 * 相关文件：
 *   src/components/EmptyState.vue、各视图中使用 AppPanel 的地方。
 * 阅读顺序：
 *   src/components/AppShell.vue → 本文件 → src/components/AppButton.vue。
 */

export default {
  name: 'AppPanel',

  props: {
    // @impl VUE3-7.1.1 Vue 2 对应写法是 props 选项 + 模板直接使用：Vue 3 的 props 由 defineProps 声明，
    // 在模板中可直接写 title；Vue 2 在 props 里声明后同样直接使用，无需 this.props.title。
    // 两者的 props 都是单向数据流：父级更新会流入子级，子级不能反写。
    title: {
      type: String,
      default: ''
    },

    // 副标题只是可选的说明文字，默认空串而不是 undefined，模板里 v-if="desc" 更稳定。
    desc: {
      type: String,
      default: ''
    },

    // flush 为 true 时主体不留内边距，适合表格/列表贴边显示。
    flush: {
      type: Boolean,
      default: false
    },

    // @impl VUE3-7.1.5 Vue 2 对应写法是 default / required / validator：Vue 3 的 defineProps 用类型或
    // withDefaults 提供默认值、required 标记必填；Vue 2 在 props 对象里写同样的三个字段。
    // 注意：required 只在开发环境警告，不会抛错；默认值对 Object/Array 必须用函数返回，
    // 否则多个实例共享同一个数组。本文件的 tone 就是演示默认值与校验器的组合。
    tone: {
      type: String,
      default: 'default',
      validator: (value) => ['default', 'accent', 'danger'].includes(value)
    }
  },

  computed: {
    // @impl VUE3-7.3.4 Vue 2 对应写法是“在模板里用 $attrs，不要缓存到 data”：Vue 3 的 attrs 对象不是
    // 响应式的，但 useAttrs() 每次渲染返回最新值；Vue 2 的 this.$attrs 同样是普通对象，
    // 赋值给 data 之后就不再更新。因此本组件在模板里直接 v-bind="$attrs"，
    // 每次渲染都重新求值，父级新增的 aria-label / data-* 才能及时透传。
    //
    // 头部是否渲染：标题、描述、actions 插槽任一存在即渲染。
    // 注意 $slots 在渲染时是可用的，但不要在 created 里读它（那时还拿不到插槽内容）。
    hasHeader() {
      return Boolean(this.title || this.desc || this.$slots.actions)
    }
  }
}
/*

 * ── 阅读复盘：面板容器 ─────────────────────────────────────
 * AppPanel 是页面里最常见的“卡片”：标题、描述、操作区、内容、底部。
 * 它把 panel 的 DOM 结构与间距固定下来，页面只填内容。
 *
 * 【1】props
 * title/desc 是字符串快捷方式；flush 去掉 body 内边距（表格/代码块
 * 需要贴边）；tone 控制左边框语义色（danger 用于危险区）。
 *
 * 【2】作用域插槽
 * title 插槽把 fallback（title prop）与 desc 传给调用方：
 * <template #title="{ fallback, desc }">...</template>。
 * 这样调用方既能自定义标题，又能复用默认文案。
 *
 * 【3】三个插槽
 * actions 在标题右侧；default 是主体；footer 是底部操作。
 * 插槽为空时不渲染对应容器，避免多余间距。
 *
 * 【4】$attrs 透传
 * 根节点是 section，父组件的 id/class/aria-* 会合并；
 * 组件内部用 v-bind="$attrs" 是因为根节点已有 class 绑定，
 * 显式转发让意图更清楚（也兼容未来改成多根节点）。
 *
 * 【5】flush 的边界
 * flush 只去掉 padding，不去掉标题与底部的间距；表格需要贴边，
 * 但标题仍应有呼吸感。
 *
 * 【6】tone 的白名单
 * 只允许 default/accent/danger；未知值回落到 default，避免
 * 调用方拼错类名导致样式丢失。
 *
 * 【7】常见错误：在 panel 里再套 panel
 * 会形成双层边框与阴影，视觉很重；需要分组时用 divider/标题，
 * 不要嵌套卡片。
 *
 * 【8】测试建议
 * 1）不传 title 时标题区不应渲染；
 * 2）flush 时 body 无 padding；
 * 3）tone="danger" 左边框变红；
 * 4）footer 为空时底部不占位。

 */
</script>

<style scoped>
/* 通过 tone 给面板加一条顶部强调线；颜色全部来自全局 CSS 变量，自动适配深色主题。 */
.panel {
  border-top: 3px solid var(--border);
}

.tone-accent {
  border-top-color: var(--accent);
}

.tone-danger {
  border-top-color: var(--danger);
}
</style>
