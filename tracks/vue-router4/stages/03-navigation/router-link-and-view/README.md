# RouterLink 与 RouterView 组件 API

对应线上知识卡：[ROUTER4-3.2 RouterLink 与 RouterView 组件 API](https://cordis.234.wiki/cards/f62b2928-0928-4a8d-943f-65e7afb6dc28)

## 本练习练什么

用 `RouterLink` 的 custom 插槽自定义链接渲染，用 `RouterView` 的 v-slot 显示命中的组件。

## 涉及文件

- `src/App.vue（TODO）`
- `src/router/index.js`
- `src/views/HomeView.vue`
- `src/views/AboutView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 router-link-and-view
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/App.vue：把“自定义 RouterLink”里 TODO 的 `<span>` 换成 `<a :href="href" @click="navigate">`，并显示 `isActive` 状态。
- src/App.vue：把 TODO 的 `<RouterView />` 改成 `v-slot="{ Component }"` 并用 `<component :is="Component" />` 渲染。

## 完成标准（可观察结果）

- 点击自定义链接能跳到 /about，地址变成 /about，且当前链接显示“激活”。
- 切换路由时页面区域显示对应视图组件，不出现空白。
- 默认的 `router-link-active` 类也能在激活链接上看到加粗效果。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `RouterLink` 加 `custom` 后，插槽里的 `<a>` 需要手动绑定 `href` 和 `@click="navigate"`？
- [U2] `RouterView` 的 `v-slot="{ Component }"` 配 `<component :is="Component" />` 和直接写 `<RouterView />` 在渲染结果上是什么关系？
