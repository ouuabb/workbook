# VUE2-4.7 $attrs 与透传属性

对应线上知识卡：[VUE2-4.7 $attrs 与透传属性](https://cordis.234.wiki/cards/f89d50a3-b1d8-4f74-9621-66fb857d5aaa)

## 目标

当子组件需要把父组件传来的非 prop 属性和事件转发给内部元素时，使用 `$attrs` 和 `$listeners`。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-attrs-fallthrough
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `MyInput.vue` 的内部 `input` 上补上 `v-bind="$attrs"` 与 `v-on="$listeners"`。
2. 运行后确认父组件传入的 `placeholder`、`autocomplete` 生效，聚焦输入框时 focus 计数增加。
3. 在 `input` 上单独写一个 `class="inner"`，观察父组件传的 class 与内部 class 如何合并；说明 `$attrs` 是否包含 class 和 style。
4. 把 `inheritAttrs` 改成 `true`，对比根元素上的属性落点。

## 自检

- placeholder 和 autocomplete 出现在内部 input 上。
- 聚焦输入框时父组件的 focus 计数增加。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- `src/App.vue`
- `src/MyInput.vue`
