# reactive 解构为什么丢响应式

对应线上知识卡：[VUE3-2.2.4 reactive 解构为什么丢响应式](https://cordis.234.wiki/cards/903844e4-925b-4f84-bd42-88bdacea1d59)

## 目标

定位并修复解构 `reactive` 对象造成的响应式丢失，让模板重新跟随代理属性更新。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-reactive-destructure
```

只想换端口时加 `--port 5174`。

## 任务

1. 删除 `const { count, label } = state` 这行解构。
2. 把模板里用到的 `count` 和 `label` 改成 `state.count` 和 `state.label`。
3. 保持 `increment` 中 `state.count += 1` 的写法不变，不要引入 `toRefs` / `toRef`。

## 自检

- 页面初始显示 `count：0`，点击“加 1”后数字立即增长。
- 提示文字 `点击加 1` 正常显示。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么解构出来的 `count` 只是值副本，修改它不会触发页面更新？
- [U2] 修复后为什么模板使用 `state.count` 就能随 `increment` 更新？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
