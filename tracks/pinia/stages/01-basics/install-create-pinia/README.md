# 安装创建与初始化

对应线上知识卡：[PINIA-1.2 安装创建与初始化](https://cordis.234.wiki/cards/09a7d020-97b7-458c-9583-63b276e437d2)

## 本练习练什么

在应用入口创建并安装 Pinia，再从组件里读取 store 的初始 state。

## 涉及文件

- `src/main.js`
- `src/App.vue`
- `src/stores/settings.js`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia install-create-pinia
```

## TODO 位置

`src/main.js`：用 `createPinia()` 创建实例，并在挂载前调用 `app.use(pinia)`。

## 完成标准（可观察结果）

- 页面先提示“尚未安装 Pinia”；补全入口后显示“当前主题：light（深色：否）”。
- 点击“切换主题”，主题在 `light` 与 `dark` 之间切换，深色状态同步变化。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么必须在挂载前执行 `app.use(pinia)`，页面才不会停在“尚未安装 Pinia”？
- [U2] `toggleTheme` 修改 `theme` 后，`isDark` 为什么不需要在 action 里手动更新？
