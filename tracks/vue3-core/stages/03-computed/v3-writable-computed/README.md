# 可写 computed 的 get 与 set

对应线上知识卡：[VUE3-3.1.4 可写 computed 的 get 与 set](https://cordis.234.wiki/cards/1a937bb4-b476-4e8f-b3f1-e2271a5fef0f)

## 目标

在 `src/App.vue` 中补全 `timeoutSeconds` 的 `get` 与 `set`，让“存毫秒、显示秒”的双向换算成立。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-writable-computed
```

只想换端口时加 `--port 5174`。

## 任务

1. 补全 `get`：返回 `timeoutMs.value / 1000` 四舍五入后的整数秒。
2. 补全 `set`：把输入转成数字，有限且不小于 0 时乘 1000 写回 `timeoutMs.value`，否则写 0。
3. 保留模板里的 `v-model.number="timeoutSeconds"`，不要直接改模板或绕过 computed 写输入框。
4. 完成后在输入框分别输入 5、0 和非法内容验证。

## 自检

- 初始状态显示“超时 1000 ms”，输入框里是 1。
- 输入 5 后页面显示“超时 5000 ms”。
- 输入 0 或清空/输入非法值时显示“不设超时”，`timeoutMs` 回到 0。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `timeoutSeconds` 的 `get` 和 `set` 分别在什么时候执行？
- [U2] 为什么 `set` 必须把结果写回源状态 `timeoutMs.value`？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
