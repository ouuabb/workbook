---
id: VUE2-5.2
title: mounted 与 DOM 就绪
series: 5
project_refs:
  - starters/vue2-project/src/components/AppShell.vue
  - starters/vue2-project/src/components/AppInput.vue
coverage_level: exercised
verification: 练习版 AppShell.vue:213 的 @todo；mounted 后读取 $el 宽度并绑定窗口监听
---

# VUE2-5.2 mounted 与 DOM 就绪

## 概念

- `mounted` 在组件首次渲染的 DOM 插入父节点后调用；此时 `$el`、`$refs` 可用。
- 子组件的 `mounted` 先于父组件触发；父组件的 `mounted` 里可以认为子组件已挂载。
- 需要「渲染后下一帧」的 DOM 状态（如尺寸、滚动）用 `mounted` + `$nextTick`。
- 服务端渲染（SSR）不会执行 `mounted`，依赖 DOM 的逻辑要放在 `mounted` 而非 `created`。

## 最小示例

```js
export default {
  name: 'MyLayout',
  data() {
    return { sidebarWidth: 0, ticking: false }
  },
  mounted() {
    this.measure()
    window.addEventListener('resize', this.onResize, { passive: true })
    this.$once('hook:beforeDestroy', () => {
      window.removeEventListener('resize', this.onResize)
    })
  },
  methods: {
    measure() {
      const sidebar = this.$refs.sidebar
      this.sidebarWidth = sidebar ? sidebar.getBoundingClientRect().width : 0
    },
    onResize() {
      if (this.ticking) return
      this.ticking = true
      window.requestAnimationFrame(() => {
        this.measure()
        this.ticking = false
      })
    }
  }
}
```

## 边界与常见错误

- `mounted` 不保证所有异步内容（图片、接口数据）已渲染；需要等数据时用 `$nextTick` 或 watch。
- 在 `mounted` 里发请求是常见做法，但首屏会先渲染空态；需要 SSR/预取时改用 `asyncData`/`created` + loading 状态。
- 父组件 `mounted` 时子组件已挂载，但孙子组件的异步内容仍可能未完成。
- `mounted` 只执行一次；后续显示/隐藏用 `v-show` 不会再次触发。

## 项目落点

- `starters/vue2-project-exercises/src/components/AppShell.vue:213` 的 5.1.2 练习：`mounted` 时测量侧边栏宽度并监听窗口 resize。
- `starters/vue2-project/src/components/AppInput.vue` 在 `mounted` 里根据 `autofocus` 调用 `focus()`。

## 自测

1. 父组件 `mounted` 时子组件挂载了吗？
2. `mounted` 里能保证接口数据已渲染吗？
3. SSR 下 `mounted` 会执行吗？

## 官方文档

- [Vue 2 API：mounted](https://v2.cn.vuejs.org/v2/api/#mounted)
- [Vue 2 指南：实例与生命周期](https://v2.cn.vuejs.org/v2/guide/instance.html#%E7%94%9F%E5%91%BD%E5%91%A8%E6%9C%9F%E5%9B%BE%E7%A4%BA)
