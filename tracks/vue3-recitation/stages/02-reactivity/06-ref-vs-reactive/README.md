# ref 与 reactive

对应线上知识卡：[VUE3R-2.3 ref 与 reactive](https://cordis.234.wiki/cards/62f1b976-86fb-436e-ae85-01675e83ab7e)

## 目标

用 ref 整体替换对象，用 toRef 和 toRefs 把 reactive 属性转成保持同步的 ref，并观察普通对象作为 toRef 源时的行为。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation ref-vs-reactive
```

只想换端口时加 `--port 5174`。

## 任务

1. 用 `toRef(form, 'count')` 得到 `count`，替换 `src/App.vue` 里的 `ref('待实现')` 占位。
2. 用 `toRefs(form)` 解构出 `note`，替换 `src/App.vue` 里的 `ref('待实现')` 占位。
3. 实现 `replaceUser`，把 `user.value` 整体替换为 `{ name: '新用户', city: '上海' }`。
4. 实现 `incrementCount`，通过 `toRef` 得到的 `count` 加 1。
5. 实现 `editNote`，通过 `toRefs` 解构出的 `note` 改成“已同步”。

## 自检

- 页面加载时 user 显示小林 / 杭州，form.count 为 0，form.note 为“原值”；此时 `count` 和 `note` 仍是占位“待实现”（完成 TODO 1、2 后才会显示 count 为 0、note 为“原值”）。
- 点击“整体替换 user”后，user 显示新用户 / 上海。
- 点击“count +1”后，form.count 和 toRef 得到的 count 同时加 1。
- 点击“修改 note”后，form.note 和 toRefs 解构出的 note 同时变成“已同步”。
- 点击“改 plain.count”后页面上的 plain.count 和 plainCount 仍显示旧值（不触发重新渲染）；再点击“刷新显示”后两者显示同步后的新值，刷新次数增加。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
