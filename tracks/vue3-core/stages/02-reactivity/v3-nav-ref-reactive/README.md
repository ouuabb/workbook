# VUE3-2.3 ref 与 reactive：选型与互相转换

- 线上知识卡：[VUE3-2.3 ref 与 reactive：选型与互相转换](https://cordis.234.wiki/cards/75e1a779-8c1f-42c5-ad56-ccf5e3fc2dff)
- 练习说明：这是导航层的组块练习，按卡片里的“基本语法”和“使用边界”完成 `src/App.vue`，先让页面跑通，再对照卡片复盘。
- 运行：`npm run ex -- vue3-core v3-nav-ref-reactive`

## 任务

1. 在 `src/App.vue` 中用 `reactive` 声明 `profile = { name: "", city: "" }`。
2. 用 `toRefs(profile)` 解构出 `name` 与 `city`，在模板中分别绑定两个输入框。
3. 同时展示一个只读预览；页面显示两个字段的当前值和“更新预览”按钮，点击按钮把 `city` 改为 `杭州` 并保留 `name`。

## 自检

- 在输入框修改名字和城市时预览同步变化。
- 点击“更新预览”后城市变为 `杭州`，名字保持之前输入的内容。

## 理解题

做完后在 [理解题.md](./理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 对应知识卡的“基本语法”与“使用边界”部分。
- `src/App.vue` 的 `TODO` 注释。
