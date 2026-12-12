# Vue 3 原子知识卡 · 项目覆盖表

> 覆盖对象：`vue-learning-lab/starters/` 下四套「API 调试台」教学项目。等级含义：`exercised` 练习版有对应 TODO；`implemented` 参考版有真实实现；`demonstrated` 有可运行演示/种子数据；`referenced` 仅注释引用。卡片级覆盖取四套项目中的最高级（exercised > implemented > demonstrated > referenced）。
>
> 本表由 `vue-learning-lab/scripts/scan-coverage.mjs` 扫描源码里的 `@card/@impl/@demo/@todo` 标记生成，不手工维护；每张卡的 `project_refs` 元数据与之同源。

## 总览

| 项目 | implemented | demonstrated | exercised | referenced | 覆盖 |
| --- | --- | --- | --- | --- | --- |
| vue3 参考版（`starters/vue3-project`） | 79 | 0 | 0 | 0 | 79/79 |
| vue3 练习版（`starters/vue3-project-exercises`） | 0 | 0 | 51 | 28 | 79/79 |
| vue2 参考版（`starters/vue2-project`） | 36 | 0 | 0 | 43 | 79/79 |
| vue2 练习版（`starters/vue2-project-exercises`） | 0 | 0 | 45 | 34 | 79/79 |

## 逐卡矩阵

| 编号 | 卡片 | vue3 参考 | vue3 练习 | vue2 参考 | vue2 练习 |
| --- | --- | --- | --- | --- | --- |
| [VUE3-1.1.1](https://cordis.234.wiki/cards/3dd48e13-afdc-4c15-a1ca-7786002a6eec) | setup 是什么 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-1.1.2](https://cordis.234.wiki/cards/0b83309e-823b-4037-9ea3-c5088ae81921) | setup 的执行时机 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-1.1.3](https://cordis.234.wiki/cards/911d5532-9ba6-4713-ab0f-c28b4032fdca) | setup 里的 this 为什么是 undefined | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-1.1.4](https://cordis.234.wiki/cards/1599b47f-432c-4490-a323-0981418d37a1) | setup 的返回值如何暴露给模板 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-1.2.1](https://cordis.234.wiki/cards/20378c23-b3be-493e-9d99-a85b179f8d82) | script setup 是什么 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-1.2.2](https://cordis.234.wiki/cards/31468e14-d45d-439a-99ef-881fd85a4055) | script setup 与 setup 的区别 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-1.2.3](https://cordis.234.wiki/cards/803700b1-6de7-45d3-a886-79219dc4c8b0) | script setup 的组件名与 defineOptions | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-2.1.1](https://cordis.234.wiki/cards/8c06f75e-13ad-4cf2-a2b0-a1ee549827f1) | ref 是什么 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-2.1.2](https://cordis.234.wiki/cards/764c8dae-95aa-4a5c-bfed-123bbc8c8bf3) | ref 的 .value 规则 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-2.1.3](https://cordis.234.wiki/cards/b0f929a8-fea1-4cf8-8fa9-e654f8c75700) | ref 在模板里自动解包 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-2.1.4](https://cordis.234.wiki/cards/ee13e6f8-2670-4d81-b335-7983058bf677) | ref 放对象时内部发生什么 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-2.1.5](https://cordis.234.wiki/cards/c85f8dd8-2053-4cdf-a736-ee4b8d96daa7) | ref 在 reactive 里自动解包 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-2.2.1](https://cordis.234.wiki/cards/811e1091-bac2-49d2-9db6-ffb328ba2775) | reactive 是什么 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-2.2.2](https://cordis.234.wiki/cards/84ca42fd-7f70-4bdc-b10b-10788c49c11a) | reactive 只能接收对象 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-2.2.3](https://cordis.234.wiki/cards/09eff463-1ffa-459e-88a9-fb931751d120) | reactive 的深层代理 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-2.2.4](https://cordis.234.wiki/cards/903844e4-925b-4f84-bd42-88bdacea1d59) | reactive 解构为什么丢响应式 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-2.2.5](https://cordis.234.wiki/cards/c0d2f017-9fa4-49ca-870a-f95c6721fe8b) | reactive 整体替换为什么丢响应式 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-2.2.6](https://cordis.234.wiki/cards/1232953e-e590-44dc-b7f1-2b4e17ded531) | shallowRef 与 shallowReactive 的边界 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-2.3.1](https://cordis.234.wiki/cards/8be0fe26-9571-414b-ac85-2ab7d0fc91c1) | ref 与 reactive 怎么选 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-2.3.2](https://cordis.234.wiki/cards/de5417c0-b7f5-475c-8526-0e2a4b5c082e) | toRef 是什么 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-2.3.3](https://cordis.234.wiki/cards/35f9f39a-2866-4fcc-83ee-2f5546419902) | toRefs 是什么 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-2.3.4](https://cordis.234.wiki/cards/6faba041-ef36-4c6f-846f-7e22bc1e99c7) | 响应式丢失怎么排查 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-3.1.1](https://cordis.234.wiki/cards/bbd0cc51-3919-4263-b22d-2ba61cc3012b) | computed 是什么 | implemented（真实实现） | referenced（注释引用） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-3.1.2](https://cordis.234.wiki/cards/439924fd-a467-41ab-85c5-a55f44632b4f) | computed 的缓存 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-3.1.3](https://cordis.234.wiki/cards/0183960f-8fb1-4937-bef1-a9c7fa9400a0) | computed 与 method 的区别 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-3.1.4](https://cordis.234.wiki/cards/1a937bb4-b476-4e8f-b3f1-e2271a5fef0f) | 可写 computed 的 get 与 set | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-3.1.5](https://cordis.234.wiki/cards/853f26f8-2b0d-4bbc-b326-c2958824789b) | computed 的依赖追踪边界 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-4.1.1](https://cordis.234.wiki/cards/c389c71e-9c84-434e-85ed-e57a3b405584) | watch 是什么 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-4.1.2](https://cordis.234.wiki/cards/28a8c71d-ec3c-4ff4-8039-868b0c5c9df9) | watch 的四种源 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-4.1.3](https://cordis.234.wiki/cards/419a25ca-4275-4bad-8b03-27610be0ddc6) | watch 的 new 与 old | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-4.1.4](https://cordis.234.wiki/cards/2a4d3303-a5b5-4bbe-b55d-46dfd3bc58e7) | watch 的 immediate | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-4.1.5](https://cordis.234.wiki/cards/9b4f5204-d7c4-4f97-bb56-476f635ee26b) | watch 的 deep | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-4.1.6](https://cordis.234.wiki/cards/f08b6205-bee6-45db-9add-cf38c2c6eb1b) | watch 监听对象属性 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | referenced（注释引用） |
| [VUE3-4.1.7](https://cordis.234.wiki/cards/e7b143e4-0b9d-4e58-bb48-8fd0217ee3cf) | watch 的 flush 时机 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-4.1.8](https://cordis.234.wiki/cards/4b6d8cad-3027-4ad1-b62a-847e472e5f1b) | watch 的 stop 与自动停止 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-4.2.1](https://cordis.234.wiki/cards/2646d34f-814e-41a1-bd5e-4fed2b8e6669) | watchEffect 是什么 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-4.2.2](https://cordis.234.wiki/cards/c8955ef4-93f3-487e-abd6-f5d9bf2bab74) | watchEffect 与 watch 的区别 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-4.2.3](https://cordis.234.wiki/cards/ea0630d5-833a-40fe-84c2-f1b68f25e3e0) | watchEffect 的清理函数 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-5.1.1](https://cordis.234.wiki/cards/3ff41687-04b6-4b8c-b446-0172bc291459) | 生命周期钩子是什么 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-5.1.2](https://cordis.234.wiki/cards/6a2f73cc-c67d-40db-8121-e7332aa0a40f) | onMounted | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-5.1.3](https://cordis.234.wiki/cards/71cd9e00-68da-43b9-834a-ec03eb1faed0) | onUpdated | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-5.1.4](https://cordis.234.wiki/cards/48813eac-32c9-4e16-b8cd-c675e8c69791) | onUnmounted 与清理 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-5.1.5](https://cordis.234.wiki/cards/f2ad39de-3dda-4050-b6ad-92e80a89719b) | 组合式生命周期与选项式的对应 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-5.1.6](https://cordis.234.wiki/cards/b162ec8a-8d4d-47e5-9f4d-fcd2057b9a15) | 父子组件挂载顺序 | implemented（真实实现） | referenced（注释引用） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-6.1.1](https://cordis.234.wiki/cards/03fb86d7-11d6-4609-a153-ccf50addf72d) | 模板 ref 是什么 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-6.1.2](https://cordis.234.wiki/cards/d7f0f614-60e2-4e7d-975b-da220cd48a64) | 模板 ref 获取 DOM | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-6.1.3](https://cordis.234.wiki/cards/7e2ed362-5ae8-4f6b-a63f-755f0a44194b) | 模板 ref 获取组件实例 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-6.1.4](https://cordis.234.wiki/cards/fa0f1647-de51-4871-a41b-4b79753c4986) | defineExpose 与组件封装边界 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-6.1.5](https://cordis.234.wiki/cards/54d9780a-54dc-47b2-81be-2dfdee7f9edd) | nextTick 是什么 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-7.1.1](https://cordis.234.wiki/cards/9f4d5210-27a6-4f4f-9c74-a17179ce089e) | props 是什么 | implemented（真实实现） | referenced（注释引用） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-7.1.2](https://cordis.234.wiki/cards/8d1f4d01-a733-4254-a0c8-71b6a2695103) | defineProps 的运行时声明 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-7.1.3](https://cordis.234.wiki/cards/f300ac2d-49c8-4767-accf-d169575b1d4b) | defineProps 的类型声明 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-7.1.4](https://cordis.234.wiki/cards/2a84a2fa-927b-4fb0-b0e3-eb831e82b511) | props 是只读的 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-7.1.5](https://cordis.234.wiki/cards/25009db5-56fc-41cc-a1cc-8c6016a76dec) | props 的默认值与必填 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-7.2.1](https://cordis.234.wiki/cards/ae80bbf1-ef22-4cea-9068-d061ee35ffee) | 自定义事件是什么 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-7.2.2](https://cordis.234.wiki/cards/437d1690-d0e0-400d-af76-618bbe95a0c6) | defineEmits 的写法 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-7.2.3](https://cordis.234.wiki/cards/9d7993c6-7bce-499b-8dd3-1abb7de07172) | 事件名与 v-on 的大小写 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | referenced（注释引用） |
| [VUE3-7.3.1](https://cordis.234.wiki/cards/26937ced-cde2-4ba9-83f4-0e38e9eb2f05) | v-model 在组件上展开成什么 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-7.3.2](https://cordis.234.wiki/cards/1496634e-90c4-4ad8-ae5a-788da3cda4ae) | 多个 v-model 与自定义 v-model 名 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-7.3.3](https://cordis.234.wiki/cards/17d38c17-7189-47ad-9f18-941c49148218) | $attrs 是什么 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-7.3.4](https://cordis.234.wiki/cards/6905b7ed-fe94-4a40-86a4-429284d0623b) | $attrs 为什么不是响应式 | implemented（真实实现） | referenced（注释引用） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-7.3.5](https://cordis.234.wiki/cards/ee456c18-0773-499d-b435-4cd7de3b4de4) | inheritAttrs 与 v-bind="$attrs" | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | referenced（注释引用） |
| [VUE3-7.4.1](https://cordis.234.wiki/cards/d270b53e-9a96-4ede-9557-102c72082ba1) | provide/inject 的边界 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-7.4.2](https://cordis.234.wiki/cards/9487986a-8d5f-497c-b2a0-dcb8317c7128) | provide 的值如何保持响应式 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-7.4.3](https://cordis.234.wiki/cards/4a6046fe-252f-467b-a6e4-f7a53279911a) | mitt 事件总线 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-7.4.4](https://cordis.234.wiki/cards/a590efe1-3bc4-4fd2-8450-3370c5a0f909) | $refs 与 $parent 为什么不推荐 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-8.1.1](https://cordis.234.wiki/cards/7f3c831f-2687-4ea5-a2de-276eb7708f5f) | 插槽是什么 | implemented（真实实现） | referenced（注释引用） | implemented（真实实现） | referenced（注释引用） |
| [VUE3-8.1.2](https://cordis.234.wiki/cards/dcd28422-6357-4b81-a7cb-b8296fbd4707) | 具名插槽 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-8.1.3](https://cordis.234.wiki/cards/a0a385ec-06ab-47f2-ba61-8890044a2d10) | 作用域插槽 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-8.1.4](https://cordis.234.wiki/cards/f5a68827-8327-4c89-b0b3-201591936481) | $slots 判断插槽是否存在 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-9.1.1](https://cordis.234.wiki/cards/e4ee053e-5a88-4292-8d08-26eab4665190) | 自定义 hooks 是什么 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-9.1.2](https://cordis.234.wiki/cards/37d13f47-d895-4e25-bee6-e84980ef2b41) | hooks 的调用时机 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-9.1.3](https://cordis.234.wiki/cards/448b2173-c6ca-4950-8d4a-366a88414745) | hooks 的清理责任 | implemented（真实实现） | exercised（练习 TODO） | referenced（注释引用） | exercised（练习 TODO） |
| [VUE3-9.1.4](https://cordis.234.wiki/cards/bf8a6cc8-5770-4f4e-a97c-b45a8577eafb) | hooks 与 mixin 的区别 | implemented（真实实现） | referenced（注释引用） | referenced（注释引用） | referenced（注释引用） |
| [VUE3-10.1.1](https://cordis.234.wiki/cards/9486870c-6227-4032-af67-e55c69ad3c18) | 模板插值 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-10.1.2](https://cordis.234.wiki/cards/66eeeb27-a468-4091-a7f5-67780cff9b00) | v-bind 与 v-on | implemented（真实实现） | referenced（注释引用） | implemented（真实实现） | exercised（练习 TODO） |
| [VUE3-10.2.1](https://cordis.234.wiki/cards/cbe20a73-4e79-4a98-b6a6-2bf4cb40df51) | 单文件组件的三块 | implemented（真实实现） | referenced（注释引用） | implemented（真实实现） | referenced（注释引用） |
| [VUE3-10.2.2](https://cordis.234.wiki/cards/00c7d61e-6226-4142-bf65-bcbe0dd0c689) | scoped 样式 | implemented（真实实现） | referenced（注释引用） | implemented（真实实现） | referenced（注释引用） |
| [VUE3-10.2.3](https://cordis.234.wiki/cards/32f0c1c6-c362-4188-a280-8099735bb5e0) | Vite 项目入口 | implemented（真实实现） | exercised（练习 TODO） | implemented（真实实现） | exercised（练习 TODO） |

## 统计口径

- 一张卡在一个项目里可以有多处标记，取最高等级计入矩阵；全部落点写入该卡 `metadata.project_refs`。
- 练习版 `exercised` 表示该卡在练习版有可验收的 TODO 任务，具体阶段见各项目 `docs/stages.md`。
- 重新生成：在 `vue-learning-lab` 下执行 `node scripts/scan-coverage.mjs && node scripts/build-notes.mjs`。
