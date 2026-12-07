# 阶段 04-detail · 请求详情与离开确认

> 参考版：编辑已有请求，并处理“有未保存修改时离开”的组件内守卫。

## 先读

- `RequestDetailView.vue`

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
