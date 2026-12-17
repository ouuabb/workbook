# reactive 的深层代理

对应线上知识卡：[VUE3-2.2.3 reactive 的深层代理](https://cordis.234.wiki/cards/09eff463-1ffa-459e-88a9-fb931751d120)

## 目标

修改嵌套对象最里层的属性，验证 `reactive` 默认会递归代理。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-reactive-deep
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `rename`：把 `state.user.profile.name` 改成 `'Grace'`。
2. 实现 `toggleTheme`：切换 `state.settings.theme` 的 `'light'` / `'dark'`。
3. 不要重新赋值 `state` 或中间层对象。

## 自检

- 页面初始显示 `name：Ada，theme：light`。
- 点击两个按钮后，最里层的 `name` 和 `theme` 都立即更新。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `state.user.profile.name` 这类嵌套属性是怎么变成响应式的？
- [U2] 为什么直接修改最里层属性也能更新页面？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
