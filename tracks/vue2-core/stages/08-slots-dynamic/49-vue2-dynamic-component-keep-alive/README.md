# 动态组件与 keep-alive

对应线上知识卡：[VUE2-8.4 动态组件与 keep-alive](https://cordis.234.wiki/cards/fb467e75-0314-4d5c-bb0e-a3334b167dbd)

## 目标

在 `src/App.vue` 中补全 `<component :is="current">` 并用 `<keep-alive :include="['GeneralSettings', 'DataSettings']">` 缓存两个设置页的输入状态。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-dynamic-component-keep-alive
```

## 任务

1. 打开 `src/App.vue`，把占位文案替换成 `<keep-alive :include="['GeneralSettings', 'DataSettings']">` 包裹的 `<component :is="current" />`。
2. 保持 `import` 与 `components` 注册不变，切换按钮只改 `current`（组件名 `GeneralSettings` / `DataSettings`）。
3. 不要改 `src/components/` 里的两个设置组件，观察 `activated` 钩子的激活次数。

## 自检

- 初始显示“通用设置”，在“站点名称”输入框里输入任意文字。
- 点击“数据”切到“数据设置”，再点“通用”切回来，输入框里的文字仍然保留（说明实例被缓存）。
- 每次切回一个设置页，其“激活次数”会加 1；被缓存组件不会重新 `mounted`，而是触发 `activated`。
- 浏览器控制台没有关于 `Unknown custom element` 或 `include` 不匹配的警告

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- `src/components/GeneralSettings.vue` 与 `src/components/DataSettings.vue` 的 `name` 和 `activated`。
- 对应知识卡的“概念”“最小示例”和“边界与常见错误”部分。
