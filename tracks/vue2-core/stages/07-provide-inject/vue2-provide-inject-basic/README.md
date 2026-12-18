# VUE2-7.1 provide / inject 跨层注入

对应线上知识卡：[VUE2-7.1 provide / inject 跨层注入](https://cordis.234.wiki/cards/6ab2a3e5-d3ae-41e0-8100-7145fd9caa82)

## 目标

App 通过 `provide` 提供应用元信息，中间的 ChildLayout 不转交 props，最深层 GrandchildBadge 用 `inject` 直接取到。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-provide-inject-basic
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `GrandchildBadge.vue` 中声明 `inject: ['appMeta']`，并添加 `computed.versionText` 返回 `appMeta.name + " / " + appMeta.version`（为空时返回“未注入”）。
2. 在模板里渲染 `versionText`，保留空值兜底。
3. 运行后确认中间层 `ChildLayout` 没有接收或转交 `appMeta`，但孙组件仍显示“Vue2 Console / 2.0.0”。
4. 思考：如果把 `appMeta` 改名，`inject` 不跟着改会发生什么？把结论写在注释里。

## 自检

- `ChildLayout` 的 props 中没有 appMeta，也没有写 provide。
- 孙组件显示 `Vue2 Console / 2.0.0`。
- `inject` 的键名与 `provide` 的键名一致。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- `src/App.vue`
- `src/ChildLayout.vue`
- `src/GrandchildBadge.vue`
