# 阶段 10-integration · 完整验收

> 参考版：按用户路径走一遍，确认所有知识点都有落点，而不是只跑到首页。

## 逐文件导读

本阶段没有新源码，只有两份“索引型”文档；真正的代码在 01–09 阶段，验收时逐个回看。

| 文件 | 对应知识点 | 先读什么 | 验收什么 |
| --- | --- | --- | --- |
| `docs/coverage.md` | 知识点 → 文件位置的总索引 | 按“基础与响应式 / 组件 / 逻辑复用 / 路由 / Pinia”五段扫一遍 | 随便点一个知识点，能在对应文件里找到那段代码 |
| `README.md`（项目根） | 启动方式、脚本、端口、目录结构 | 先看“怎么运行”，再看目录说明 | 能说出 `npm run dev` 用的是 5175 端口（练习版是 5176） |

## 本阶段读法

本阶段没有新源码，读法是“按用户路径回看”：从首页发一次请求 → 保存到集合 → 打开详情 → 去历史重放 → 换环境再发 → 看 Toast → 去设置页切紧凑模式并重置 → 地址栏故意输错 URL 看 404。每走一步停一下，回到对应阶段的源码注释确认“这一步由哪个文件负责”。

1. `01-shell`：入口与外壳是否讲得通。
2. `02-workbench` → `03-collections` → `04-detail` → `05-history`：主流程一条线。
3. `06-environments` → `07-feedback`：横切能力。
4. `08-settings` → `09-router`：配置类与导航类收尾。

## 关键知识点

- 全流程
- 边界
- 错误状态
- 持久化

## 对应 zx 笔记

- [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
- [Vue 3 的 script setup 是什么](https://cordis.234.wiki/notes/35b0bb0f-5351-4830-bf05-35612b542606)
- [Vue 3 的 ref 是什么](https://cordis.234.wiki/notes/9b581499-812c-413f-84e2-635201f7f6b1)
- [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
- [Vue 3 的 ref 与 reactive 对比](https://cordis.234.wiki/notes/db6a35d7-0c01-443e-ad68-97c82e3d2a40)
- [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
- [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
- [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
- [Vue 3 的 watchEffect 是什么](https://cordis.234.wiki/notes/7ae8aace-3f74-4e00-a06b-932ad694204d)
- [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
- [Vue 3 的 ref 如何获取 DOM 与组件实例](https://cordis.234.wiki/notes/ac92f87e-ef37-4a94-a8e5-fa564970bec6)
- [Vue 3 的 props 如何实现父传子](https://cordis.234.wiki/notes/029e04bd-fca5-4a11-893c-39e9e2df8c3d)
- [Vue 3 的自定义 hooks 如何复用逻辑](https://cordis.234.wiki/notes/5fe93aaa-401f-4749-b575-fc7b98560e39)
- [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
- [Vue 3 的 mitt 事件总线怎么用](https://cordis.234.wiki/notes/f45a2b87-8cf0-4f45-9ba1-0a0e2713eab8)
- [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
- [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
- [Vue 3 的 slots 是什么](https://cordis.234.wiki/notes/b5297117-c826-4d75-87b0-548932c6d14b)

## 本阶段必须完成

- [ ] 按验收清单逐项操作
- [ ] 故意制造空集合/失败请求
- [ ] 记录仍不理解的 API

## 验收

按上面的任务逐项运行，确认页面可操作、控制台无报错，再进入下一阶段。

本阶段代码都在本目录；入口文件 `src/main.js` 和样式 `src/styles.css` 保持根目录。

## 知识卡片（会在后续文件重复出现）

> 重复不是复制粘贴错误，是复习。第一次没记住，就在下一个文件里再读一遍。

**Pinia 持久化**

- 插件在 store 创建时恢复快照，用 `$subscribe` 在变化后写回 localStorage。
- `$subscribe` 的 detached 选项避免订阅跟着组件销毁。
- 持久化失败不能让应用崩溃；读写都要 try/catch。

**$patch**

- `$patch` 适合一次改多个 state 字段，或重置一组设置。
- 只重置当前 store 时，先写清楚哪些字段要恢复默认。

**跨 store**

- 删除集合时可能还要清历史；在 action 里调用另一个 store 的 action，避免页面层拼逻辑。
- store 之间不要循环依赖；必要时把共享逻辑放到单独模块。

