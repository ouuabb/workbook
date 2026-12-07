# 阶段 07-feedback · 通知与事件总线

> 参考版：用 mitt 把“请求完成、复制、保存”这类反馈送到全局 Toast。

## 逐文件导读

| 文件 | 对应知识点 | 先读什么 | 验收什么 |
| --- | --- | --- | --- |
| `emitter.js` | mitt 最小 API、模块级单例 | `export const emitter = mitt()` 为什么只建一次 | 能解释“每个组件各建一个 emitter 就收不到消息” |
| `useToast.js` | 无状态 composable、统一 payload | `show()` 只有一行 emit | 能说出它为什么不返回响应式状态 |
| `ToastHost.vue` | 订阅 / 取消订阅、定时器清理、列表 key | `onMounted` 与 `onUnmounted` 是否成对 | 提示 2.6 秒后自动消失；切页面时提示不中断 |

## 本阶段读法

1. 先读 `emitter.js`：理解“发布方和订阅方必须拿到同一个实例”。
2. 再读 `useToast.js`：发布端有多薄。
3. 然后读 `ToastHost.vue`：订阅端怎么接收、排队、自动关闭、卸载清理。
4. 最后回到任意页面看 `toast.show(...)` 的调用，确认业务代码完全不知道提示框长什么样。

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

## 知识卡片（会在后续文件重复出现）

> 重复不是复制粘贴错误，是复习。第一次没记住，就在下一个文件里再读一遍。

**mitt**

- mitt 是一个很小的发布订阅事件总线，适合跨组件通知。
- 订阅要在组件卸载时取消，否则组件销毁后回调仍可能执行。
- 全局 toast 不应该由每个页面各写一份；用事件总线把“发通知”和“显示通知”分开。

**生命周期清理**

- 定时器、事件订阅、AbortController 都要在 `onUnmounted` 里清理。

