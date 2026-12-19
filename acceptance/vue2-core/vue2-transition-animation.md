# 验收单：vue2-transition-animation

- 练习：`vue2-core/stages/08-slots-dynamic/50-vue2-transition-animation`
- 知识卡：VUE2-8.5 过渡与动画
- 验收版本：1

## 必过项

- [B1] 点击“隐藏”/“显示”时，`.fade-box` 元素不是瞬间消失或出现，而是透明度渐变；过渡期间在开发者工具中能看到 `fade-enter-active`、`fade-enter-to`、`fade-leave-active`、`fade-leave-to` 等 Vue 2 过渡类名。
- [B2] 点击“添加一项”/“移除最后一项”时列表项有进入/离开过渡；页面列表容器仍是 `<ul class="item-list">`（不是默认的 `<span>`），每个列表项保留基于 `item.id` 的稳定 `:key`。
- [C1] 只在 `src/App.vue` 的模板和 `<style scoped>` TODO 处补全：用 `<transition name="fade">` 包裹 `v-if="show"` 的段落，用 `<transition-group name="list" tag="ul" class="item-list">` 改造列表；按 README 补全 `fade` 与 `list` 的进入/离开过渡类（`fade` 为 `transition: opacity 0.3s ease`，`fade-enter`/`fade-leave-to` 与 `list-enter`/`list-leave-to` 为 `opacity: 0`，`list-leave-active` 加 `position: absolute`）；不改数据和方法。

## 理解题

- [U1] 为什么单个元素用 `<transition>`，而列表要用 `<transition-group>`？列表项为什么必须有稳定 `key`？
  - 关键点：`<transition>` 只能包裹单个元素/组件做进入离开过渡；多个列表项需要 `<transition-group>` 管理；稳定 `key` 让 Vue 正确识别每一项，删除/移动时才不会复用错元素，过渡才能对应到正确的节点。
- [U2] 为什么还要写 `.fade-enter`/`.fade-leave-to` 为 `opacity: 0`，而不是只写 `transition`？
  - 关键点：`transition` 只规定过渡属性与时长，还需要起始/结束状态的样式变化；进入时从 `fade-enter`（透明度 0）到 `fade-enter-to`，离开时从 `fade-leave` 到 `fade-leave-to`（透明度 0），才有可动画的透明度差值。

## 不检查

- 页面布局、配色、字体、按钮和列表项样式。
- `list` 过渡的具体时长；只要求实现过渡与 `position: absolute` 等 README 指定规则。
