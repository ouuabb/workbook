# VUE3-4.1.8 watch 的 stop 与自动停止

知识卡：https://cordis.234.wiki/cards/4b6d8cad-3027-4ad1-b62a-847e472e5f1b

## 目标

保存 watch 返回的停止函数，体验停止后无法恢复、只能重建 watcher。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-watch-stop
```

## 任务

在 src/App.vue 中实现 startWatch()/stopWatch()/restartWatch()：startWatch 内监听 count 并更新 log 与 runs（保存 stop 函数），stopWatch 调用停止函数，restartWatch 重新建立；停止后修改 count 不再更新提示。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 初始修改 count 后提示与 runs 更新
- [ ] 点击「停止监听」后再修改 count 不再更新
- [ ] 点击「重建」后修改 count 又能更新
- [ ] watch 在 setup 顶层创建时会随组件卸载自动停止

## 你可以先看

- 回看知识卡《watch 的 stop 与自动停止》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 里找到 TODO 注释，先只改 TODO 标出的部分
