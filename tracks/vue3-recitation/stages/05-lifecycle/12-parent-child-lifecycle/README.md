# 父子组件的生命周期顺序

对应线上知识卡：[VUE3R-5.2 父子组件顺序](https://cordis.234.wiki/cards/ce9e9575-02ac-4f77-bc0c-28a6a65c6697)

## 目标

通过父子组件日志验证挂载、更新、卸载各阶段的执行顺序；父组件由独立组件承载，可以真正卸载来观察卸载顺序。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation parent-child-lifecycle
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/OrderChild.vue` 注册 `onBeforeMount` 和 `onMounted`，分别发送“子 beforeMount”和“子 mounted”；在 `onMounted` 中把 `mountedAt` 设为“子组件已挂载（DOM 可读）”。
2. 在 `src/OrderChild.vue` 注册 `onBeforeUpdate` 和 `onUpdated`，分别发送“子 beforeUpdate”和“子 updated”。
3. 在 `src/OrderChild.vue` 注册 `onBeforeUnmount` 和 `onUnmounted`，分别发送“子 beforeUnmount”和“子 unmounted”。
4. 在 `src/ParentBox.vue` 的 TODO 4-1～TODO 4-3 注册父组件的 `onBeforeMount`、`onMounted`、`onBeforeUpdate`、`onUpdated`、`onBeforeUnmount`、`onUnmounted`，分别发送“父 beforeMount”“父 mounted”“父 beforeUpdate”“父 updated”“父 beforeUnmount”“父 unmounted”。
5. 对照页面日志，检查挂载、更新和卸载时父子钩子的先后顺序。

## 自检

- 页面加载后日志顺序：父 beforeMount → 子 beforeMount → 子 mounted → 父 mounted。
- 点击“父 count +1”后日志顺序：父 beforeUpdate → 子 beforeUpdate → 子 updated → 父 updated。
- 点击“隐藏父组件（卸载）”后日志顺序：父 beforeUnmount → 子 beforeUnmount → 子 unmounted → 父 unmounted。
- 子组件挂载后显示“子组件已挂载（DOM 可读）”。
- 点击“重新挂载父组件”后再次按挂载顺序出现父子日志；“父 count +1”只在父组件显示时可见。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答上面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
