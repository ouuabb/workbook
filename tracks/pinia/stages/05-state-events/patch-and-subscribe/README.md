# $patch 与 $subscribe

对应线上知识卡：[PINIA-5.1 $patch 与 $subscribe](https://cordis.234.wiki/cards/75bf5240-3d81-4b3f-8c4c-b9d614238e9b)

## 本练习练什么

分别用对象形式与函数形式调用 `$patch` 修改 state，并用 `$subscribe` 监听变化、在卸载时取消订阅。

## 涉及文件

- `src/App.vue`
- `src/stores/counter.js`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia patch-and-subscribe
```

## TODO 位置

`src/App.vue`：补全 `patchObject`、`patchFunction`，以及 `$subscribe` 的注册与取消。

## 完成标准（可观察结果）

- 页面初始显示 `count = 0`、日志为空。
- 点击“对象 $patch +1”后 `count` 加 1，日志新增一条并包含当前 count。
- 点击“函数 $patch 加 step”后 `count` 增加 `step`，日志再新增一条；离开组件时订阅被取消。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 对象形式和函数形式的 `$patch` 有什么区别，各自适合什么场景？
- [U2] 为什么要在 `onUnmounted` 中调用 `$subscribe` 返回的停止函数？
