# 过滤器 filters

对应线上知识卡：[VUE2-9.3 过滤器 filters](https://cordis.234.wiki/cards/b8b9002c-00bb-4387-8439-31d6b8477fea)

## 目标

在 `src/filters/format.js` 中实现并全局注册 `formatDuration` 与 `formatBytes` 两个过滤器，并在 `src/App.vue` 的插值里用管道使用它们。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-filters
```

## 任务

1. 打开 `src/filters/format.js`，实现 `formatDuration(ms)`：
   - 非法值（非有限数字）或负数返回 `'—'`；
   - 小于 1000 返回 `${Math.round(ms)} ms`；
   - 否则返回 `${(ms / 1000).toFixed(2)} s`。
2. 实现 `formatBytes(bytes)`：
   - 非法值或负数返回 `'—'`；
   - 小于 1024 返回 `${bytes} B`；
   - 否则返回 `${(bytes / 1024).toFixed(1)} KB`。
3. 在 `format.js` 末尾用 `Vue.filter('formatDuration', formatDuration)` 与 `Vue.filter('formatBytes', formatBytes)` 注册全局过滤器。
4. 打开 `src/App.vue`，把“耗时”和“大小”两处原始值改成通过 `| formatDuration` 与 `| formatBytes` 输出。

## 自检

- 第一条数据：耗时显示 `1.50 s`，大小显示 `2.0 KB`。
- 点击“换一条数据”：第二条为 `500 ms`、`512 B`；第三条（负数/大数）为 `—`、`1024.0 KB`。
- 模板中确实用了管道语法 `{{ record.duration | formatDuration }}`，而不是在 JS 里手动调用函数。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么过滤器不能写在 `v-model` 里？
- [U2] 从 Vue 2 迁移到 Vue 3 时，过滤器应该改成什么？

## 你可以先看

- `src/filters/format.js` 与 `src/App.vue` 的 `TODO` 注释。
- `src/main.js` 中对过滤器模块的引入。
- 对应知识卡的“概念”“最小示例”和“边界与常见错误”部分。
