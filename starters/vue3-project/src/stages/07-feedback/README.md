# 阶段 07-feedback · 通知与事件总线

> 参考版：用 mitt 把“请求完成、复制、保存”这类反馈送到全局 Toast。

## 先读

- `emitter.js`
- `useToast.js`
- `ToastHost.vue`

## 关键知识点

- mitt
- 组合式函数
- 生命周期清理
- 定时器清理

## 对应 zx 笔记

- [Vue 3 的 mitt 事件总线怎么用](https://cordis.234.wiki/notes/f45a2b87-8cf0-4f45-9ba1-0a0e2713eab8)
- [Vue 3 的自定义 hooks 如何复用逻辑](https://cordis.234.wiki/notes/5fe93aaa-401f-4749-b575-fc7b98560e39)
- [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)

## 本阶段必须完成

- [ ] 补 toast 队列
- [ ] 补自动关闭
- [ ] 补卸载清理

## 验收

按上面的任务逐项运行，确认页面可操作、控制台无报错，再进入下一阶段。

本阶段代码都在本目录；入口文件 `src/main.js` 和样式 `src/styles.css` 保持根目录。
