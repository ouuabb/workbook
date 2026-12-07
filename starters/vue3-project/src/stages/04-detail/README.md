# 阶段 04-detail · 请求详情与离开确认

> 参考版：编辑已有请求，并处理“有未保存修改时离开”的组件内守卫。

## 逐文件导读

| 文件 | 对应知识点 | 先读什么 | 验收什么 |
| --- | --- | --- | --- |
| `RequestDetailView.vue` | `toRef` 路由参数、`reactive` 草稿、`watch` 重新灌入、`onBeforeRouteLeave` | 文件头的数据流，再看 `watch(..., { immediate: true })` | 改一个字段后点返回会弹确认；保存后再返回不弹；换一个 `requestId` 时表单更新 |

## 本阶段读法

1. 先读 `watch` 那一段：理解“草稿从哪里来、什么时候重新灌”。
2. 再读 `save()`：看清保存时为什么要深拷贝 `params` / `headers`。
3. 最后读 `onBeforeRouteLeave`：它是本阶段唯一的新 API，注意“返回 true / false / 路由地址”的区别。
4. 刷新页面或直接关闭标签页不会触发组件内守卫，这是 Vue Router 的设计，不是 bug。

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

- [ ] 补请求重载与保存
- [ ] 补 dirty 标记
- [ ] 补离开确认

## 验收

按上面的任务逐项运行，确认页面可操作、控制台无报错，再进入下一阶段。

本阶段代码都在本目录；入口文件 `src/main.js` 和样式 `src/styles.css` 保持根目录。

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

