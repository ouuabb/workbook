<template>
  <section class="app-panel" :class="`app-panel--${tone}`">
  <!--
    @impl VUE3-10.2.2 这里实现了 scoped 样式（见文件末尾的 <style scoped>）：
    编译时 Vue 会给本组件渲染出的元素加上 data-v-xxxxxx 属性，并把选择器改写成
    `.app-panel[data-v-xxxxxx]`，因此 .app-panel 里的标题样式不会漏到别的组件。
  -->

    <header v-if="title || $slots.header" class="app-panel__head">
      <!--
        @impl VUE3-8.1.2 这里实现了具名插槽：header / actions / footer 三个插入点各有 name。
        父组件用 `<template #header>` 填充；没填时这里渲染默认标题（回退内容）。
      -->
      <slot name="header">
        <h2 class="app-panel__title">{{ title }}</h2>
        <p v-if="subtitle" class="app-panel__subtitle">{{ subtitle }}</p>
      </slot>
      <div v-if="$slots.actions" class="app-panel__actions">
        <slot name="actions" />
      </div>
    </header>

    <div class="app-panel__body">
      <slot />
    </div>

    <!--
      @impl VUE3-8.1.4 这里实现了 $slots 判断插槽是否存在：父组件没写 <template #footer> 时
      $slots.footer 为 undefined，整个 footer 不渲染；不需要额外传一个 hasFooter 属性。
    -->
    <footer v-if="$slots.footer" class="app-panel__foot">
      <slot name="footer" />
    </footer>
  </section>
</template>

<script setup>
/**
 * 本文件教什么：
 *   1. 具名插槽（header / actions / footer）与默认插槽的组合：一个「卡片容器」如何被复用。
 *   2. `$slots` 的用途：没有内容就不渲染空壳结构。
 *   3. scoped 样式解决「组件样式互相污染」。
 *   4. 父子组件挂载顺序：本组件永远是子，父的 mounted 晚于子的 mounted。
 * API / 语法最小用法：
 *   ```vue
 *   <AppPanel title="最近历史">
 *     <p>默认插槽内容</p>
 *     <template #actions><AppButton>清空</AppButton></template>
 *   </AppPanel>
 *   ```
 * 在数据流里起什么作用：
 *   纯展示容器，不读 store、不发请求。所有页面都用它包裹内容块，从而只写业务、不写边框阴影。
 * 常见错误：
 *   1. 用 `v-if="$slots.footer"` 却把 footer 内容写在默认插槽里 → 永远不渲染。
 *   2. 把父组件的数据当成自己的 props 再传一遍 → 多一层无意义的中转。
 *   3. 在 scoped 样式里写 `.app-panel .app-input` 期望改到子组件内部 → 子组件根元素之外改不到。
 *   4. 以为子组件挂载晚于父组件 → 顺序其实是「父 beforeMount → 子 mounted → 父 mounted」。
 * 相关文件：
 *   src/components/AppButton.vue（常放进 #actions）、src/styles.css（.app-panel 基础样式）、
 *   src/views/*.vue（使用方）。
 * 阅读顺序：
 *   AppButton.vue / AppInput.vue 之后读本文件，再到 views/DashboardView.vue 看用法。
 */
// ────────────────────────────────────────────────────────────
// 本文件精读（续）：通用面板
// 页面里的每个区块都长得一样：标题、说明、右上角操作、内容
// ────────────────────────────────────────────────────────────
//
// 【八、插槽契约】
// - header：整体替换头部；不传则用 title/subtitle 兜底。
// - actions：右上角操作区，通常放按钮。
// - default：内容区，必填。
// - footer：底部说明或次要操作。
// 为什么提供 header 插槽？个别面板需要自定义（如带状态灯）。
//
// 【九、props 细节】
// - title：字符串，为空时头部只显示 actions。
// - subtitle：补充说明，字号小于标题，颜色 --muted。
// - tone：'default' | 'danger'，danger 时头部用危险色边条。
//   为什么用 tone 而不是重写样式？保持面板外观一致。
//
// 【十、语义与可访问性】
// 1. 头部标题用 h3，页面里 h1 只有页头一处。
// 2. section 元素自带语义，屏幕阅读器可跳转。
// 3. actions 区按钮要有可读文本或 aria-label。
//
// 【十一、反例】
// 反例一：面板里再嵌面板，边框套边框，层级混乱。
// 反例二：title 传空字符串还渲染留白，应用 v-if 判断。
// 反例三：danger 面板用于普通提示，红色失去警示含义。
//
// 【十二、练习】
// 1. 增加可折叠版本（details/summary）。
// 2. 增加 loading 骨架。
//
// ────────────────────────────────────────────────────────────

defineProps({
  // 标题为空时整个 header 不渲染，方便做「无头面板」。
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  // tone 控制左侧强调色，取值由 styles.css 里的 .app-panel--xxx 决定。
  tone: { type: String, default: 'default' },
})

/**
 * @impl VUE3-5.1.6 这里实现了父子组件挂载顺序：本文件是子组件，父组件（如 DashboardView）
 * 的 setup 先执行、beforeMount 先触发，但 mounted 要等所有子组件都 mounted 之后才执行。
 * 所以「父拿得到子的 DOM、子拿不到父已挂载的事实」；卸载顺序刚好相反：父先 beforeUnmount，子后 unmounted。
 */
</script>

<style scoped>
/* 只写面板自身的排版，颜色与间距来自全局变量，主题切换时自动跟随。 */
.app-panel {
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface);
  box-shadow: var(--shadow-sm);
}

.app-panel__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--line);
}

.app-panel__title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.app-panel__subtitle {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 12px;
}

.app-panel__actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.app-panel__body {
  padding: 16px;
}

.app-panel__foot {
  padding: 12px 16px;
  border-top: 1px dashed var(--line);
  color: var(--muted);
  font-size: 12px;
}

.app-panel--danger {
  border-color: var(--danger-line);
}
</style>
