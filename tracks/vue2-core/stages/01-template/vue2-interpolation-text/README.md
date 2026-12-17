# 插值表达式与文本输出

对应线上知识卡：[VUE2-1.1 插值表达式与文本输出](https://cordis.234.wiki/cards/a736c961-f46b-43b4-b33d-faf116b5ff01)

## 目标

在模板里用插值表达式、`v-text`、`v-html` 和 `v-bind` 分别输出文本与属性，避开属性插值与 `v-html` 的安全坑。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-interpolation-text
```

只想换端口时加 `--port 5174`。

## 任务

1. 把 `<a href="{{ url }}">` 改成 `v-bind` 写法，让链接真的指向 `url`。
2. 用 `v-text` 渲染 `summary`，对比它和 `{{ summary }}` 的结果。
3. 用 `v-html` 渲染 `rawHtml`，并思考为什么用户输入不能这样渲染。
4. 在页面里加一个三目表达式，根据 `loading` 显示“加载中…”或“已完成”。

## 自检

- 链接的 `href` 不再原样显示 `{{ url }}`，点击地址正确。
- `summary` 以纯文本显示；`rawHtml` 中的 `<strong>` 被解析成加粗文本。
- 切换 `loading` 后，三目表达式显示的文字随之变化。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么不能把 `url` 直接写在 `href="{{ url }}"` 里，而要改用 `v-bind`？
- [U2] `v-text` 和 `v-html` 在渲染 `summary` 与 `rawHtml` 时有什么区别？为什么用户输入不能直接用 `v-html`？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
