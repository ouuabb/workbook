# reactive

对应线上知识卡：[VUE3R-2.2 reactive](https://cordis.234.wiki/cards/dd2e4143-58b5-481c-a4a4-21434553fecd)

## 目标

通过 reactive 代理读写嵌套属性，并用 toRefs 解构后继续保持响应式；观察直接读写原对象与普通解构快照的行为。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation reactive-proxy
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/App.vue` 中把占位的 `name` 改成通过 `toRefs(state)` 解构得到的 ref。
2. 实现 `changeCity`，通过 `state` 代理把城市改成“上海”。
3. 实现 `changeNested`，让 `state.nested.level` 加 1。
4. 实现 `rename`，通过解构出的 `name` ref 改成“小王”。

## 自检

- 页面加载时显示 state.name 小林、raw.name 小林、城市 杭州、嵌套 level 为 1，普通解构快照 nameSnapshot 为小林。
- 点击“改城市”和“嵌套 level +1”，对应显示更新。
- 点击“改名”后，state.name 和 toRefs 解构出的 name 同时显示小王，普通解构快照 nameSnapshot 仍显示小林。
- 点击“直接改 raw.name”后页面仍显示旧值（不触发重新渲染）；再点击“刷新显示”或“改城市”等会触发重新渲染的按钮后，state.name 和 raw.name 都显示原对象的新值；其中只有“刷新显示”会让刷新次数增加。
- 上述现象说明代理不复制原对象、读写落在原对象上，且只有通过代理读写才收集、触发依赖。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
