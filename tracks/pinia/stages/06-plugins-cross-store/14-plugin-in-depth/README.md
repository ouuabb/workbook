# Pinia 插件详解

对应线上知识卡：[PINIA-6.2 Pinia 插件详解](https://cordis.234.wiki/cards/93352567-6b51-4235-8742-bae8c9a6dd4d)

## 本练习练什么

实现一个持久化插件：store 创建时从 `localStorage` 恢复，之后通过 detached 订阅把 state 写回。

## 涉及文件

- `src/plugins/persist.js`
- `src/main.js`
- `src/App.vue`
- `src/stores/counter.js`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia plugin-in-depth
```

## TODO 位置

`src/plugins/persist.js`：补全创建时读取恢复与 `$subscribe(..., { detached: true })` 写回逻辑。

## 完成标准（可观察结果）

- 页面初始 `count` 为 0，存储内容为空或为上次保存的值。
- 点击“+1”后存储内容变为包含当前 `count` 的 JSON；刷新页面后 `count` 保持上次的值。
- 点击“清空本地存储并刷新”后回到初始状态。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。
