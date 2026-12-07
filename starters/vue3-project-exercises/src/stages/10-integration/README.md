# 阶段 10-integration · 完整验收

> 练习版：按用户路径走一遍，确认所有知识点都有落点，而不是只跑到首页。

## 先读

- `docs/stages.md`
- `README.md`（项目根目录）
- 前 9 个阶段的 README 与源码

## 本阶段文件导览

| 文件/目录 | 角色 | 本阶段要做什么 |
| --- | --- | --- |
| `src/stages/10-integration/README.md`（本文件） | 验收清单与自测路径 | 主文档 |
| `README.md`（项目根） | 项目说明、阶段表、参考版说明 | 对照 |
| `docs/stages.md` | 10 个阶段的任务边界 | 对照 |
| `src/stages/01-shell` … `src/stages/09-router` | 所有页面与 store | 逐项验收 |

本阶段没有新增源码；工作是把前 9 个阶段连起来，并记录仍不理解的点。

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

- [ ] 从空 localStorage 走完整链路：发请求 → 历史 → 集合 → 保存 → 编辑 → 删除
- [ ] 故意制造边界：空集合、空历史、空名称、404 响应、超时、取消
- [ ] 验证持久化：刷新、关标签页再开、手改坏 localStorage
- [ ] 验证路由：不存在的集合/请求 id、`/settings` 重定向、404、标题、滚动
- [ ] 验证反馈：保存/删除/重置都有 toast，且不叠加残留
- [ ] 记录仍不理解的 API 或行为，并指到具体阶段

## 完成标准

- [ ] 完整链路不手工改代码就能走通。
- [ ] 每个空状态都有可读文案，不是白屏。
- [ ] 请求失败、超时、取消三种情况都有可见反馈，页面不崩。
- [ ] 刷新后集合、历史、环境、设置都还在；坏数据能回默认。
- [ ] 三类守卫都实际触发过，返回值符合预期。
- [ ] 控制台无未处理异常、无 Vue 警告（只读 computed、卸载后更新等）。
- [ ] 能不看参考版，口述每个阶段的核心 API 和一处常见错误。
- [ ] `npm run build` 成功；失败时能定位到引入问题的阶段。

## 如何自测

按顺序操作，每步后刷新一次：

1. `/` 发默认 GET → 看响应 → 保存到新建集合。
2. `/history` 筛选 → 重放 → 确认草稿。
3. `/collections` 搜索 → 新建 → 进详情 → 新建请求 → 编辑 → 保存 → 删除请求 → 删除集合。
4. `/environments` 改 baseUrl → 回工作台确认实际请求变化。
5. `/settings/general` 改紧凑模式/超时 → 刷新；`/settings/data` 重置。
6. 手改 `/collections/xxx`、`/collections/xxx/requests/yyy`、`/no-such`。
7. 最后跑 `npm run build`。

完整任务边界见 `docs/stages.md`；不要把参考版直接复制进本项目。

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

