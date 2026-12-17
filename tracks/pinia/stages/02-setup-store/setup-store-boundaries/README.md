# Setup Store 边界与 Options 对照

对应线上知识卡：[PINIA-2.2 Setup Store 边界与 Options 对照](https://cordis.234.wiki/cards/66d1ecc0-43b2-41e9-acda-07bc154fa546)

## 本练习练什么

观察 Setup Store 中 ref 与非 ref 返回值的边界、`$state` 包含哪些字段，以及内置 `$reset` 是否存在。

## 涉及文件

- `src/stores/boundary.js`
- `src/App.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia setup-store-boundaries
```

## TODO 位置

`src/stores/boundary.js`：补全 `count`、`double`、普通字符串 `label`、`increment` 和 `resetCount`。

## 完成标准（可观察结果）

- 页面初始显示 `count = 0`、`double = 0`，`$state` 的键只有 `count`。
- `typeof store.$reset` 显示 `undefined`；点击“手动重置”后 `count` 回到 0。
- 点击“加一”后 `count` 与 `double` 同步变化，普通字符串 `label` 不进入 `$state`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么普通字符串 `label` 能在页面上显示，却不进入 `store.$state`？
- [U2] 为什么 Setup Store 上没有内置的 `$reset`，而 Options Store 有？
