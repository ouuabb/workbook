# reactive 只能接收对象

对应线上知识卡：[VUE3-2.2.2 reactive 只能接收对象](https://cordis.234.wiki/cards/84ca42fd-7f70-4bdc-b10b-10788c49c11a)

## 目标

把 `reactive(0)` 改造成对象容器，确认 `reactive` 只对对象和集合生效。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-reactive-object-only
```

只想换端口时加 `--port 5174`。

## 任务

1. 把 `reactive(0)` 改成 `const box = reactive({ value: 0 })`。
2. 实现 `increment`：让 `box.value` 加 1。
3. 把模板里的 `primitive` 改成 `box.value`。

## 自检

- 页面初始显示 `box.value：0`，点击“加 1”后数字增长。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `reactive(0)` 返回的仍是普通数字，不会触发更新？
- [U2] 列举至少三种 `reactive` 可以接收的对象或集合类型。

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
