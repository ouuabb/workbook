# 验收单：router-link-and-view

- 练习：`vue-router4/stages/03-navigation/07-router-link-and-view`
- 知识卡：ROUTER4-3.2 RouterLink 与 RouterView 组件 API
- 验收版本：1

## 必过项

- [B1] 点击“自定义链接”后地址变为 `/about`，页面渲染 AboutView，“自定义链接”区域显示激活状态。
- [B2] 在 `/` 与 `/about` 之间切换时，`RouterView` 区域始终渲染对应的 HomeView 或 AboutView，不出现空白。
- [B3] 顶部的默认导航链接在对应路由激活时带有 `router-link-active` 类，并呈现加粗效果。
- [C1] 只在 `src/App.vue` 的两处 TODO 修改：在 `custom` 插槽中用传出的 `href`、`navigate`、`isActive` 渲染链接并显示激活状态，把 `RouterView` 改成 `v-slot="{ Component }"` 加 `<component :is="Component" />`；不改路由表、入口和视图文件，不引入额外依赖。

## 理解题

- [U1] 为什么 `RouterLink` 加 `custom` 后，插槽里的 `<a>` 需要手动绑定 `href` 和 `@click="navigate"`？
  - 关键点：`custom` 关闭默认的 `<a>` 渲染，只通过插槽把 `href`、`navigate`、`isActive` 等提供出来；不绑 href 就没有正确地址，不调用 navigate 点击就不会走路由导航。
- [U2] `RouterView` 的 `v-slot="{ Component }"` 配 `<component :is="Component" />` 和直接写 `<RouterView />` 在渲染结果上是什么关系？
  - 关键点：插槽把当前匹配到的组件交给外部渲染；默认 `RouterView` 内部也会渲染该组件，两种写法都会显示命中组件，插槽写法便于再包 transition、keep-alive 等。

## 不检查

- 页面布局、配色、字体、链接装饰样式和额外动画。
- 本练习没有要求的懒加载、守卫、嵌套路由或额外依赖。
