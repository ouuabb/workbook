# 生命周期

对应线上知识卡：[VUE3R-5.1 生命周期](https://cordis.234.wiki/cards/93bc726c-6282-4714-b78b-efc072c9fd55)

## 目标

在子组件中注册挂载、更新、卸载、KeepAlive 钩子，读取挂载后的 DOM，观察父子挂载顺序，并用父组件捕获子组件错误。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation lifecycle-hooks
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/LifeChild.vue` 注册 `onBeforeMount` 和 `onMounted`，分别通过 `emit('log', ...)` 发送“子 beforeMount”和“子 mounted”。
2. 在 `onMounted` 中读取 `mountEl.value.tagName`，写入 `mountedTag`。
3. 注册 `onBeforeUpdate` 和 `onUpdated`，分别发送“子 beforeUpdate”和“子 updated”。
4. 注册 `onBeforeUnmount` 和 `onUnmounted`，分别发送“子 beforeUnmount”和“子 unmounted”。
5. 注册 `onActivated` 和 `onDeactivated`，分别发送“子 activated”和“子 deactivated”，用于观察 KeepAlive 缓存子组件。

## 自检

- 页面加载后出现子组件的 beforeMount、mounted 日志，且节点显示 DIV。
- 点击“改文本”后先出现“子 beforeUpdate”，再出现“子 updated”。
- 点击“卸载子组件”后先出现“子 beforeUnmount”，再出现“子 unmounted”。
- 重新挂载子组件后，子组件再次出现 beforeMount、mounted 日志。
- 点击“显示缓存子组件”后出现“子 beforeMount”“子 mounted”“子 activated”；点击“移出缓存子组件”只出现“子 deactivated”；再次显示只出现“子 activated”，不再出现 beforeMount、mounted 和 unmounted。
- 点击“子组件抛错”后日志出现“捕获错误：子组件示例错误 / ...”，页面仍可继续操作。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答上面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
