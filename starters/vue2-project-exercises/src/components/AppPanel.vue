<template>
  <!-- inheritAttrs 默认为 true：父级写在 <AppPanel> 上的 class/style 会合并到根元素。 -->
  <section class="panel" :class="`tone-${tone}`">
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
        <!-- TODO [阶段 8 · 组件通信] @todo VUE3-8.1.2
             目标：补一个具名插槽 actions，让页面把“刷新 / 新建 / 清空”按钮放进面板头部右侧
             输入：父级 <template #actions>…</template> 的内容
             输出：<slot name="actions"></slot> 渲染在 .row 容器里；父级没传时不渲染空容器
             验收：历史页、集合页头部的按钮出现在标题右侧；不传 actions 的面板右侧没有空白块
             提示：具名插槽用 name 区分；Vue 2.6+ 的 v-slot 语法与 Vue 3 相同；是否渲染可用 $slots.actions 判断 -->
        <!-- 占位：没有 actions 插槽，父级传的头部按钮会被丢弃。 -->
      </div>
    </header>

    <!-- 默认插槽：面板主体内容。flush 时去掉内边距，适合直接放表格/列表。 -->
    <!-- @card VUE3-8.1.1 默认插槽内容在“父组件”作用域编译：子组件 <slot> 只是占位，
         插槽里的 {{ message }} 读的是父组件 data，子组件 data 读不到；需要子组件数据时用作用域插槽向上传。
         Vue 2 对应写法完全相同：默认插槽内容属于父作用域，子组件用 this.$slots.default 判断是否传入。 -->
    <div class="panel-body" :class="{ flush: flush }">
      <slot></slot>
    </div>

    <!-- 具名插槽 footer：只有父级真的传了内容才渲染，避免空底栏。 -->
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
    // TODO [阶段 7 · 环境变量] @todo VUE3-7.1.1
    // 目标：补全 title/desc/flush 三个 props 的类型与默认值，让面板头部按配置渲染
    // 输入：父级 <AppPanel title="最近 50 条" desc="只保留 50 条" flush>
    // 输出：title/desc 为 String 默认 ''，flush 为 Boolean 默认 false；父级不传时同样稳定
    // 验收：title 显示在面板标题；desc 显示在标题下方；flush 为 true 时主体去掉内边距；传数组等错误类型有控制台警告
    // 提示：props 是单向数据流；默认值写 default；Object/Array 的 default 必须用函数返回
    // 占位：只保留了 title，desc/flush 现在会落进 $attrs 变成根元素上的普通属性。
    title: {
      type: String,
      default: ''
    },

    // TODO [阶段 7 · 环境变量] @todo VUE3-7.1.5
    // 目标：为 tone 补默认值与 validator，理解 required 与 validator 的作用范围
    // 输入：父级 tone="default" | "accent" | "danger" | 其他值
    // 输出：不传时 tone='default'；非法值保留原值但开发环境给出警告
    // 验收：不传 tone 时根元素 class 为 tone-default；传 tone="x" 控制台出现 Vue warn；required 只警告不抛错
    // 提示：default、required、validator 同级；validator 返回 false 只警告，值仍然保留
    // 占位：没有默认值，模板里的 `tone-${tone}` 会渲染成 tone-undefined。
    tone: {
      type: String
    }
  },

  computed: {
    // TODO [阶段 7 · 环境变量] @todo VUE3-7.3.4
    // 目标：用 inheritAttrs: false + v-bind="$attrs" 把父级透传属性只落在根元素上，并说明 $attrs 不是响应式对象
    // 输入：父级 <AppPanel data-test="history" aria-label="历史面板" class="mt">
    // 输出：data-*/aria-* 出现在根 section 上；class/style 仍自动合并；不产生多余的包裹节点
    // 验收：审查元素能在 section 上看到 data-test 与 aria-label；把 $attrs 存进 data 后父级改属性不再同步
    // 提示：先加 inheritAttrs: false，再在模板写 v-bind="$attrs"；不要在 data/computed 里缓存 this.$attrs
    // 占位：根 section 上没有 v-bind="$attrs"，data-*/aria-* 会落到组件根元素但显式绑定不会生效。

    // 头部是否渲染：标题、描述、actions 插槽任一存在即渲染。
    // 注意 $slots 在渲染时是可用的，但不要在 created 里读它（那时还拿不到插槽内容）。
    hasHeader() {
      return Boolean(this.title || this.desc || this.$slots.actions)
    }
  }
}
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
