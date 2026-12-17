# VUE2-4.10 组件注册：全局组件与局部组件

对应线上知识卡：[VUE2-4.10 组件注册：全局组件与局部组件](https://cordis.234.wiki/cards/e1cc63ef-35fd-47b1-9216-6283996122b7)

## 目标

区分全局注册与局部注册：全局组件在任何组件模板中都能使用，局部组件只在声明它的组件里可用。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-component-registration
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `src/main.js` 中导入 `MyButton.vue`，并用 `Vue.component('AppButton', MyButton)` 完成全局注册。
2. 在 `App.vue` 的 `components` 中确认已局部注册 `MyLayout`。
3. 运行后确认页面能同时渲染全局的 `AppButton` 与局部的 `MyLayout`。
4. 思考：如果在 `MyLayout.vue` 里同时使用一个只在本组件注册的小组件，它在 `App.vue` 里可用吗？把结论写在注释里。

## 自检

- `main.js` 里有全局注册代码，`App.vue` 的 `components` 里有 `MyLayout`。
- 页面显示布局标题、说明和两个按钮。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `App.vue` 的 `components` 里只声明了 `MyLayout`，为什么模板里直接写 `<AppButton>` 仍然可用？
- [U2] 如果 `MyLayout.vue` 自己注册了一个只给它内部使用的小组件，`App.vue` 模板里能直接使用那个小组件吗？

## 你可以先看

- `src/main.js`
- `src/App.vue`
- `src/MyLayout.vue`
- `src/MyButton.vue`
