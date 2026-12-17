# script setup 与 setup 的区别

对应线上知识卡：[VUE3-1.2.2 script setup 与 setup 的区别](https://cordis.234.wiki/cards/31468e14-d45d-439a-99ef-881fd85a4055)

## 目标

并排实现普通 `setup()` 与 `<script setup>` 两个组件，体会能力相同、写法与暴露方式不同。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-setup-vs-script-setup
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `NormalCounter.vue` 的普通 `setup()` 中显式 `return { count, increment }`。
2. 在 `ScriptCounter.vue` 的 `<script setup>` 顶层创建 `count` 和 `increment`，不写 `return` 或 `export default`。
3. 不要修改 `App.vue` 的模板结构。

## 自检

- 两个组件初始都显示 `count：0`，点击各自按钮都能加 1。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 普通 `setup()` 漏写 `return` 时模板会出现什么现象？
- [U2] `<script setup>` 编译后是否仍然存在 `setup()`？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
