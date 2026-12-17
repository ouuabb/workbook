# $subscribe 与 $onAction

对应线上知识卡：[PINIA-5.2 $subscribe 与 $onAction](https://cordis.234.wiki/cards/3bd5b9c3-8735-4fd1-b9d6-6835f60baa69)

## 本练习练什么

同时监听 state 变化与 action 调用，分别记录绑定 action 的入口、成功结果和错误，并正确停止订阅。

## 涉及文件

- `src/App.vue`
- `src/stores/entries.js`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia subscribe-and-on-action
```

## TODO 位置

`src/App.vue`：注册 `$subscribe` 和 `$onAction`，把事件写入日志，并在卸载时调用两个停止函数。

## 完成标准（可观察结果）

- 页面初始显示空列表与空日志。
- 输入 URL 点击“添加”后列表增加一项，日志出现 state 变化与 action 的 start/after 记录。
- URL 留空点击“添加”时列表不变，日志出现 action 的 onError 记录。
- 点击“清空”后列表归零，日志再次记录 state 变化。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `$subscribe` 和 `$onAction` 分别监听什么？为什么本练习两个都要注册？
- [U2] action 抛错时，页面的 `try/catch` 会不会影响 `$onAction` 的 `onError` 记录？为什么？
