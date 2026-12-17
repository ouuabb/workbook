# VUE3-4.1.6 watch 监听对象属性

知识卡：https://cordis.234.wiki/cards/f08b6205-bee6-45db-9add-cf38c2c6eb1b

## 目标

用 getter 源精确监听对象里的单个字段，而不监听整个对象。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-watch-getter
```

## 任务

在 src/App.vue 中用 getter 源 () => form.value.url 监听 URL，回调把 tip 更新为 URL 从「旧值」改成「新值」；切换 form.value.method 时 tip 不应变化。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 修改 URL 后 tip 显示旧值与新值
- [ ] 切换 GET/POST 后 tip 保持不变
- [ ] 提示文案初始为「只监听 URL，换方法不会触发」

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么用 getter 源监听单个字段，而不是直接 `watch(form, ...)`？
- [U2] 回调里的“旧值→新值”从哪里来？

## 你可以先看

- 回看知识卡《watch 监听对象属性》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 里找到 TODO 注释，先只改 TODO 标出的部分
