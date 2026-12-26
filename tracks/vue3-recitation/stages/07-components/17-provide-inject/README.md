# provide/inject

对应线上知识卡：[VUE3R-7.4 provide/inject](https://cordis.234.wiki/cards/df5b4eb6-d97f-47d4-a856-3e245f7decc9)

## 目标

用 provide/inject 跨层级共享响应式主题，观察覆盖、默认值、只读注入被拒绝写入，以及普通字符串不响应的对照。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation provide-inject
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/App.vue` 用 `provide` 提供 `theme`、`readonly(site)` 和 `source`（值为“来自 App”）。
2. 在 `src/ParentPanel.vue` 用 `provide('source', sourceText.value)` 覆盖 App 提供的同名 key；注意传的是当前字符串值，不是 ref 本身。
3. 在 `src/DeepChild.vue` 用 `inject` 读取 `theme`、`site`、`source`，并用 `inject('missing', '默认值')` 给缺失 key 默认值。
4. 实现 `changeColor`：把 `theme.color` 改成“紫色”，观察 App 和 DeepChild 同步变化。

## 自检

- 页面加载后 DeepChild 显示 theme 蓝色、站点名 Vue 笔记、source 来自 ParentPanel、missing 默认值，readonly 写入结果仍为“尚未尝试写入”。
- 点击 DeepChild 的“改成紫色”后 App 和 DeepChild 显示的主题颜色都变为紫色；再点 App 的“App 切换主题”可以切回蓝色，两边同步。
- 点击 App 的“切换站点名”后 DeepChild 的站点名同步变化，说明 readonly 包裹后的对象仍能跟随源更新。
- 点击 DeepChild 的“尝试写 site.name”后，控制台出现 target is readonly 警告，页面显示“写入被拒绝，站点名仍为「Vue 笔记」”（或当前站点名），App 和 DeepChild 的站点名都不变成“后代试图篡改”。
- 点击 ParentPanel 的“切换 ParentPanel 的 source 源值”后，ParentPanel 的 source 源值在“来自 ParentPanel”和“ParentPanel 已改名”之间切换，但 DeepChild 注入的 source 始终是初始的“来自 ParentPanel”，说明普通字符串不是响应式的。
- App 里 source 的 provide 被 ParentPanel 的同名 provide 覆盖，DeepChild 最初读到来自 ParentPanel。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

`mitt` 和 `$refs`/`$parent` 只作为理解题 U3、U5 的范围，本练习不在页面中演示，也不需要安装 mitt 或引入额外依赖。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
