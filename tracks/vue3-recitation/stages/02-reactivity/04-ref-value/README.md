# ref

对应线上知识卡：[VUE3R-2.1 ref](https://cordis.234.wiki/cards/8d627f2e-6539-4047-b3b4-203032fbeb2e)

## 目标

在脚本里用 .value 读写 ref，并验证模板顶层解包、reactive 属性解包、普通数组、普通对象嵌套和 reactive 数组元素里的 ref、对象 ref 的整体替换与 toRaw、直接改原对象不触发更新、解构快照的差异。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation ref-value
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `incrementCount`，在脚本里用 `count.value` 加 1。
2. 实现 `incrementState`，让 `state.count` 加 1（reactive 对象属性上的 ref 自动解包）。
3. 实现 `incrementFirstItem`，修改普通数组里第一个 ref 的 `.value`。
4. 实现 `incrementNested`，修改普通对象嵌套的 ref `nested.count` 的 `.value`（普通对象不会自动解包）。
5. 实现 `incrementReactiveItem`，修改 reactive 数组元素里的 ref `reactiveItems[0]` 的 `.value`（数组元素不会自动解包）。
6. 实现 `renameProfile`，修改 `profile.value.name`，观察 `toRaw` 取回的 `rawProfile.name` 同时变化。
7. 实现 `replaceProfile`，用 `profile.value = { name: '小王' }` 整体替换对象，观察页面更新而 `rawProfile` 仍是替换前的旧对象。
8. 实现 `mutateRawProfile`，直接修改 `rawProfile.name` 为“小李”，观察页面不会立即更新；再点“other +1”后页面才渲染出新值。
9. 实现 `changeSampleLabel`，修改 `sample.label`，观察 `label.value` 同步变化而解构快照 `labelSnapshot` 保持“原值”。
10. 实现 `bumpOther`，让 `other` 加 1，观察 `count` 的 `watch` 不会重跑。

## 自检

- 页面加载时顶层 count 显示 0，state.count 显示 0，items 第一项显示 1，nested.count.value 显示 100，reactiveItems 第一项显示 200，profile 与 rawProfile 都显示小林，label.value、sample.label 与 labelSnapshot 都显示“原值”，doubleCount 显示 0，watch 执行次数显示 0。
- 点击三个基础按钮，count、state.count、items 第一项各自加 1；`doubleCount` 随 count 变为两倍，watch 执行次数在 count 变化后加 1。
- 脚本里 count 和数组元素（包括普通数组、普通对象嵌套、reactive 数组元素）按 `.value` 读写，reactive 属性上的 `state.count` 直接读写（自动解包）；模板里顶层 ref 和 `state.count` 直接读，数组、普通对象嵌套和 reactive 数组元素里的 ref 仍写 `.value`。
- 点击“nested.count +1”后 100 变为 101；点击“reactiveItems[0] +1”后 200 变为 201。
- 点击“修改 profile.value.name”后 profile 与 rawProfile 都显示小王，说明对象 ref 的 `.value` 是共享底层数据的代理对象，toRaw 返回原始对象。
- 点击“整体替换 profile.value”后 profile 显示小王，rawProfile 仍显示替换前旧对象的名字（首次加载时为小林），说明整体替换 `.value` 会触发更新并指向新对象。
- 页面首次加载后点击“直接修改 rawProfile.name”，页面暂时不显示“小李”；再点击“other +1（不改 count）”，页面重新渲染后 profile 与 rawProfile 才都显示“小李”，说明直接改原对象不会触发更新。
- 点击“修改 sample.label”后 sample.label 与 label.value 都变为“新值”，labelSnapshot 仍为“原值”。
- 点击“other +1（不改 count）”后 other 增加、页面重新渲染，但 watch 执行次数保持不变。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
