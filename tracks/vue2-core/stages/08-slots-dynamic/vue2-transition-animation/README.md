# 过渡与动画

对应线上知识卡：[VUE2-8.5 过渡与动画](https://cordis.234.wiki/cards/42c810b1-f7b8-4c38-b4fb-ee7a7292875a)

## 目标

在 `src/App.vue` 中给单个元素加 `<transition name="fade">`，给列表加 `<transition-group name="list" tag="ul">`，并补齐 Vue 2 的过渡类样式。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-transition-animation
```

## 任务

1. 用 `<transition name="fade">` 包住 `v-if="show"` 的 `.fade-box` 段落。
2. 把 `v-for` 列表改成 `<transition-group name="list" tag="ul" class="item-list">`，保留每个列表项的稳定 `:key="item.id"`。
3. 在 `<style scoped>` 的 TODO 处补全 `fade` 过渡类：`.fade-enter-active, .fade-leave-active` 设置 `transition: opacity 0.3s ease`；`.fade-enter, .fade-leave-to` 设置 `opacity: 0`。
4. 补全 `list` 过渡类：`.list-enter-active, .list-leave-active` 设置过渡；`.list-leave-active` 加 `position: absolute`；`.list-enter, .list-leave-to` 设置 `opacity: 0`。

## 自检

- 点击“隐藏”/“显示”，元素不是瞬间消失/出现，而是透明度渐变为 0 或 1。
- 点击“添加一项”“移除最后一项”，列表项有进入/离开过渡；DOM 中列表容器仍是 `<ul>` 而不是默认的 `<span>`。
- 在元素切换期间用开发者工具查看 class，能看到 `fade-enter-active`、`fade-enter-to`、`fade-leave-active`、`fade-leave-to` 等 Vue 2 类名。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么单个元素用 `<transition>`，而列表要用 `<transition-group>`？列表项为什么必须有稳定 `key`？
- [U2] 为什么还要写 `.fade-enter`/`.fade-leave-to` 为 `opacity: 0`，而不是只写 `transition`？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”“最小示例”和“边界与常见错误”部分。
