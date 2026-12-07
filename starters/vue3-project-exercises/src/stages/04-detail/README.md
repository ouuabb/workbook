# 阶段 04-detail · 请求详情与离开确认

> 练习版：编辑已有请求，并处理“有未保存修改时离开”的组件内守卫。

## 先读

- `src/stages/04-detail/RequestDetailView.vue`
- `src/stages/03-collections/collections.js`（`requestById` / `updateRequest` / `removeRequest`）

## 本阶段文件导览

| 文件 | 角色 | 本阶段要做什么 |
| --- | --- | --- |
| `RequestDetailView.vue` | 草稿、脏标记、保存/删除、组件内守卫 | **改 4 处 TODO** |
| `../03-collections/collections.js` | 提供 `requestById`、`updateRequest`、`removeRequest` | 阶段 03 先补，直接用 |
| `../02-workbench/AppInput.vue` / `KeyValueEditor.vue` | 表单控件 | 读契约 |

## 关键知识点

- toRef 路由参数
- reactive 草稿
- watch
- onBeforeRouteLeave
- props / emits

## 对应 zx 笔记

- [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
- [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
- [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
- [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)

## 本阶段必须完成

- [ ] `watch([collectionId, requestId], ...)`：复制 store 数据进草稿，`params`/`headers` 逐行浅拷贝
- [ ] 给 `watch` 加上 `{ immediate: true }`，首次进入就有值
- [ ] `save()`：`updateRequest(...)` 后清 `dirty` 并提示
- [ ] `remove()`：确认 → 删除 → 提示 → 回集合详情
- [ ] `onBeforeRouteLeave`：dirty 时返回 `confirm` 的布尔值

## 完成标准

- [ ] 首次进入表单已填满；此时返回不弹确认。
- [ ] 改任意字段后返回会弹确认；取消留在原页，确定才离开。
- [ ] 保存后脏标记清空，再返回不弹确认；刷新后修改仍在。
- [ ] 删除请求后回集合详情，列表少一项。
- [ ] 草稿与 store 数据分离，没有一边输入一边写库。
- [ ] 能说出守卫返回 `false`、`undefined`、路由地址分别代表什么。

## 如何自测

1. 进入编辑页，改名称后点“返回集合”，取消一次、确定一次。
2. 只改方法下拉但不保存，返回时也应弹确认。
3. 保存后刷新，确认值还在。
4. 删除请求，确认回到集合详情且计数减少。

完整任务边界见 `docs/stages.md`；不要把参考版直接复制进本项目。

## 知识卡片（会在后续文件重复出现）

> 重复不是复制粘贴错误，是复习。第一次没记住，就在下一个文件里再读一遍。

**toRef**

- `toRef(props, 'requestId')` 把 props 的一个属性转成 ref，同时保持和 props 的连接。
- 它适合把路由参数传进 composable，或放进 `watch` 的依赖数组。

**reactive 草稿**

- 编辑已有数据时，先把 store 数据复制进 reactive 草稿。
- 用户改草稿不会立刻改 store；点保存才写回。这样“未保存离开确认”才有意义。

**watch**

- 路由参数变化时，用 `watch` 重新填充草稿；第一次也要执行，所以用 `immediate: true`。
- 不要用 computed 直接编辑 store 数据，那会把草稿和持久化数据混在一起。

**onBeforeRouteLeave**

- 组件内守卫只在当前组件离开时触发。
- 有未保存修改时返回确认结果；返回 `false` 会取消导航。

