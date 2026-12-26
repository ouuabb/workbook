# computed

对应线上知识卡：[VUE3R-3.1 computed](https://cordis.234.wiki/cards/f2e3416f-d2cb-4d9f-85d2-4a194802b4c5)

## 目标

用 computed 生成带缓存的派生值，验证条件分支依赖、缓存与 method 的差异，以及只读、可写 computed 的写法。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation computed-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 用 `computed` 计算 `total`，值等于 `price * quantity`。
2. 用 `computed` 拼接 `fullName`，值等于 `user.first + user.last`。
3. 用 `computed` 实现 `discountPrice`：`useDiscount` 为 true 时读取 `discount` 返回 `total * discount`，否则返回 `total`。
4. 创建可写 computed `nickname`（get 读取 `user.first`，set 写入 `user.first`），已有的 `setNickname` 会调用它写入。
5. 实现 `methodTotal()`：每次调用让 `methodCalls` 加 1 并返回 `price * quantity`；已有的 `callMethodFiveTimes` 会把每次返回值保存到 `methodValue`。
6. 新增 computed `cachedTotal`：getter 内让 `computedRunCount` 加 1 并返回 `price * quantity`。

## 自检

- 页面加载时 total 为 24，fullName 为“林小”，useDiscount 未开启时 discountPrice 为 24，nickname 为“林”。
- 修改单价或数量后 total 变化；开启 useDiscount 并修改折扣后 discountPrice 同步变化。
- 关闭 useDiscount 后修改折扣，discountPrice 保持原价，仍等于 total。
- 点击“写 nickname”后 nickname、user.first 和 fullName 同步变化。
- 点击“调用 method 5 次”后 method 调用次数增加 5，method 最近返回值等于 price * quantity（初始为 24）；点击“读取 computed 5 次”后 computed getter 执行次数不变。
- 修改单价或数量后，computed getter 执行次数增加 1；再次点击“调用 method 5 次”后 method 最近返回值等于修改后的 price * quantity。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
