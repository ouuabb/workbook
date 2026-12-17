# VUE2-7.4 inject 的默认值、命名冲突与调试

对应线上知识卡：[VUE2-7.4 inject 的默认值、命名冲突与调试](https://cordis.234.wiki/cards/76273cd7-f89b-478b-9108-bd50f51d2e23)

## 目标

用对象形式声明 inject，给可选注入项写默认值（工厂函数避免共享引用），并用命名空间键避免命名冲突，理解就近覆盖规则。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-inject-defaults-conflicts
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `GrandchildBadge.vue` 中用对象形式声明 inject：`appMeta` 从 `'app:meta'` 注入，默认值用工厂函数返回 `{ name: '未知应用', version: '0.0.0' }`；`theme` 默认 `'light'`。
2. 添加 `computed.metaText` 返回 `appMeta.name + ' / ' + appMeta.version`，在模板中渲染它和 `theme`。
3. 运行后确认 `theme` 显示 `dark`（最近祖先 ChildLayout 覆盖了 App 的 light），`appMeta` 显示 `Vue2 Console / 2.0.0`。
4. 点击“移除 ChildLayout 的 provide 覆盖”按钮，确认 theme 退回 App 提供的 `light`。

## 自检

- inject 使用 `{ from, default }` 对象形式，对象默认值用工厂函数。
- ChildLayout 存在时 theme 为 dark，移除覆盖后为 light。
- `app:meta` 键名带命名空间，能通过 `from` 正确映射到 `appMeta`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `theme` 显示 `dark` 而不是 App 提供的 `light`？移除 ChildLayout 的覆盖后又为什么退回 `light`？
- [U2] 为什么对象类型的默认值要写成 `default: () => ({...})` 工厂函数，而不是直接写一个对象字面量？

## 你可以先看

- `src/App.vue`
- `src/ChildLayout.vue`
- `src/GrandchildBadge.vue`
