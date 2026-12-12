# Vue 3 原子知识卡 · 总索引

> 79 张公开卡片，从旧 `vue` 容器的 18 篇主题笔记原子化重拆而来。卢曼编号是身份，只增不改；旧笔记与旧粗卡保持原样、仅作来源，新卡片不与它们耦合。
>
> 类型说明：卡片是 `knowledge-card`（有编号校验、版本与覆盖元数据），索引与覆盖表是 `note`。公共站点只给 `knowledge-card` 开 `/cards/:rid` 阅读页，因此本索引逐张给出直达链接。

## 1. setup 与组件入口（7 张）

- [VUE3-1.1.1 setup 是什么](https://cordis.234.wiki/cards/3dd48e13-afdc-4c15-a1ca-7786002a6eec) — setup 是组合式 API 的入口函数，在组件创建阶段执行，返回模板可用的状态与方法。
- [VUE3-1.1.2 setup 的执行时机](https://cordis.234.wiki/cards/0b83309e-823b-4037-9ea3-c5088ae81921) — setup 在 beforeCreate 之前执行，此时组件实例还没建好。
- [VUE3-1.1.3 setup 里的 this 为什么是 undefined](https://cordis.234.wiki/cards/911d5532-9ba6-4713-ab0f-c28b4032fdca) — setup 不能使用 this；需要的数据靠参数与返回值得出，不靠实例。
- [VUE3-1.1.4 setup 的返回值如何暴露给模板](https://cordis.234.wiki/cards/1599b47f-432c-4490-a323-0981418d37a1) — setup 返回对象，对象的键直接进入模板作用域；返回 ref 时模板自动解包。
- [VUE3-1.2.1 script setup 是什么](https://cordis.234.wiki/cards/20378c23-b3be-493e-9d99-a85b179f8d82) — script setup 是编译期语法糖，顶层声明自动暴露给模板，省掉 setup 函数与 return。
- [VUE3-1.2.2 script setup 与 setup 的区别](https://cordis.234.wiki/cards/31468e14-d45d-439a-99ef-881fd85a4055) — 两者能力等价，区别在编译产物与写法：script setup 不写 export default，也不能用 this。
- [VUE3-1.2.3 script setup 的组件名与 defineOptions](https://cordis.234.wiki/cards/803700b1-6de7-45d3-a886-79219dc4c8b0) — script setup 组件默认用文件名推断名称；要显式命名或设置 inheritAttrs 时用 defineOptions。

## 2. 响应式基础（15 张）

- [VUE3-2.1.1 ref 是什么](https://cordis.234.wiki/cards/8c06f75e-13ad-4cf2-a2b0-a1ee549827f1) — ref 把任意值包成一个带 .value 的响应式盒子，修改 .value 会触发视图更新。
- [VUE3-2.1.2 ref 的 .value 规则](https://cordis.234.wiki/cards/764c8dae-95aa-4a5c-bfed-123bbc8c8bf3) — 在脚本里读写 ref 必须用 .value；模板、reactive 属性、watch 解包处是例外。
- [VUE3-2.1.3 ref 在模板里自动解包](https://cordis.234.wiki/cards/b0f929a8-fea1-4cf8-8fa9-e654f8c75700) — 模板顶层访问 ref 时自动取 .value，写成 {{ count }} 而不是 {{ count.value }}。
- [VUE3-2.1.4 ref 放对象时内部发生什么](https://cordis.234.wiki/cards/ee13e6f8-2670-4d81-b335-7983058bf677) — ref 的值是对象时，内部用 reactive 深度代理；ref.value 拿到的是代理对象。
- [VUE3-2.1.5 ref 在 reactive 里自动解包](https://cordis.234.wiki/cards/c85f8dd8-2053-4cdf-a736-ee4b8d96daa7) — ref 作为 reactive 对象的属性时自动解包，读写不用 .value。
- [VUE3-2.2.1 reactive 是什么](https://cordis.234.wiki/cards/811e1091-bac2-49d2-9db6-ffb328ba2775) — reactive 把对象或数组变成 Proxy，属性读写被追踪，返回的不是原对象。
- [VUE3-2.2.2 reactive 只能接收对象](https://cordis.234.wiki/cards/84ca42fd-7f70-4bdc-b10b-10788c49c11a) — reactive 不能接收字符串、数字等基本类型；基本类型用 ref。
- [VUE3-2.2.3 reactive 的深层代理](https://cordis.234.wiki/cards/09eff463-1ffa-459e-88a9-fb931751d120) — reactive 默认深层响应：嵌套对象与数组读取时再包装为 Proxy。
- [VUE3-2.2.4 reactive 解构为什么丢响应式](https://cordis.234.wiki/cards/903844e4-925b-4f84-bd42-88bdacea1d59) — 解构把属性值复制成普通变量，读操作不再经过 Proxy，getter 无法收集依赖。
- [VUE3-2.2.5 reactive 整体替换为什么丢响应式](https://cordis.234.wiki/cards/c0d2f017-9fa4-49ca-870a-f95c6721fe8b) — 整体赋值替换了代理对象本身，模板仍引用旧代理，新对象不再是响应式入口。
- [VUE3-2.2.6 shallowRef 与 shallowReactive 的边界](https://cordis.234.wiki/cards/1232953e-e590-44dc-b7f1-2b4e17ded531) — 浅层 API 只代理第一层，深层修改不触发更新；用于大对象或外部实例。
- [VUE3-2.3.1 ref 与 reactive 怎么选](https://cordis.234.wiki/cards/8be0fe26-9571-414b-ac85-2ab7d0fc91c1) — 基本类型、整体替换、需要解构时用 ref；固定形状的对象集合可用 reactive。
- [VUE3-2.3.2 toRef 是什么](https://cordis.234.wiki/cards/de5417c0-b7f5-475c-8526-0e2a4b5c082e) — toRef 为对象的某个属性创建独立 ref，保持与源对象的响应式连接。
- [VUE3-2.3.3 toRefs 是什么](https://cordis.234.wiki/cards/35f9f39a-2866-4fcc-83ee-2f5546419902) — toRefs 把对象的每个属性转成 ref，解构后仍保持响应式。
- [VUE3-2.3.4 响应式丢失怎么排查](https://cordis.234.wiki/cards/6faba041-ef36-4c6f-846f-7e22bc1e99c7) — 按解构、整体替换、跨函数传值三条线检查，看响应式入口是否还在。

## 3. computed 派生（5 张）

- [VUE3-3.1.1 computed 是什么](https://cordis.234.wiki/cards/bbd0cc51-3919-4263-b22d-2ba61cc3012b) — computed 声明一个由其他响应式数据派生的只读值，依赖变化时自动重算。
- [VUE3-3.1.2 computed 的缓存](https://cordis.234.wiki/cards/439924fd-a467-41ab-85c5-a55f44632b4f) — computed 按依赖缓存，依赖不变时多次读取只算一次。
- [VUE3-3.1.3 computed 与 method 的区别](https://cordis.234.wiki/cards/0183960f-8fb1-4937-bef1-a9c7fa9400a0) — computed 有缓存且被追踪依赖；方法每次调用都执行，适合带参数的场景。
- [VUE3-3.1.4 可写 computed 的 get 与 set](https://cordis.234.wiki/cards/1a937bb4-b476-4e8f-b3f1-e2271a5fef0f) — computed 传 { get, set } 后可写；set 里应更新源数据，而不是改计算值本身。
- [VUE3-3.1.5 computed 的依赖追踪边界](https://cordis.234.wiki/cards/853f26f8-2b0d-4bbc-b326-c2958824789b) — computed 只追踪 getter 执行时读到的响应式属性；条件分支里的未读属性不会成为依赖。

## 4. watch 与 watchEffect（11 张）

- [VUE3-4.1.1 watch 是什么](https://cordis.234.wiki/cards/c389c71e-9c84-434e-85ed-e57a3b405584) — watch 显式指定数据源，在源变化时执行副作用，默认惰性。
- [VUE3-4.1.2 watch 的四种源](https://cordis.234.wiki/cards/28a8c71d-ec3c-4ff4-8039-868b0c5c9df9) — watch 可监听 ref、getter 函数、reactive 对象、包含前两者的数组。
- [VUE3-4.1.3 watch 的 new 与 old](https://cordis.234.wiki/cards/419a25ca-4275-4bad-8b03-27610be0ddc6) — 回调拿到新值与旧值；监听对象或 reactive 时两者常指向同一引用。
- [VUE3-4.1.4 watch 的 immediate](https://cordis.234.wiki/cards/2a4d3303-a5b5-4bbe-b55d-46dfd3bc58e7) — immediate 让 watch 建立时立刻执行一次回调。
- [VUE3-4.1.5 watch 的 deep](https://cordis.234.wiki/cards/9b4f5204-d7c4-4f97-bb56-476f635ee26b) — deep 递归监听对象内部变化；监听 reactive 对象时默认已是深度。
- [VUE3-4.1.6 watch 监听对象属性](https://cordis.234.wiki/cards/f08b6205-bee6-45db-9add-cf38c2c6eb1b) — 只关心某个属性时用 getter 作为源，避免 deep 带来的整树遍历。
- [VUE3-4.1.7 watch 的 flush 时机](https://cordis.234.wiki/cards/e7b143e4-0b9d-4e58-bb48-8fd0217ee3cf) — flush 决定回调在渲染前、渲染后还是同步执行，默认 pre。
- [VUE3-4.1.8 watch 的 stop 与自动停止](https://cordis.234.wiki/cards/4b6d8cad-3027-4ad1-b62a-847e472e5f1b) — watch 返回停止函数；在组件 setup 内创建的 watch 会随组件卸载自动停止。
- [VUE3-4.2.1 watchEffect 是什么](https://cordis.234.wiki/cards/2646d34f-814e-41a1-bd5e-4fed2b8e6669) — watchEffect 立即执行一次并自动收集回调里读到的响应式依赖。
- [VUE3-4.2.2 watchEffect 与 watch 的区别](https://cordis.234.wiki/cards/c8955ef4-93f3-487e-abd6-f5d9bf2bab74) — watchEffect 自动收集依赖、默认立即执行、拿不到旧值；watch 显式指定源。
- [VUE3-4.2.3 watchEffect 的清理函数](https://cordis.234.wiki/cards/ea0630d5-833a-40fe-84c2-f1b68f25e3e0) — 回调参数 onCleanup 用于取消上一次副作用，例如中止过期请求。

## 5. 生命周期（6 张）

- [VUE3-5.1.1 生命周期钩子是什么](https://cordis.234.wiki/cards/3ff41687-04b6-4b8c-b446-0172bc291459) — 生命周期钩子是组件在创建、挂载、更新、卸载各阶段开放的回调注册点。
- [VUE3-5.1.2 onMounted](https://cordis.234.wiki/cards/6a2f73cc-c67d-40db-8121-e7332aa0a40f) — onMounted 在组件首次挂载、DOM 可读之后执行。
- [VUE3-5.1.3 onUpdated](https://cordis.234.wiki/cards/71cd9e00-68da-43b9-834a-ec03eb1faed0) — onUpdated 在组件因响应式变化重渲染后执行，不要在里面对状态做无守卫的修改。
- [VUE3-5.1.4 onUnmounted 与清理](https://cordis.234.wiki/cards/48813eac-32c9-4e16-b8cd-c675e8c69791) — onUnmounted 在组件卸载后执行，用于清理定时器、监听器与订阅。
- [VUE3-5.1.5 组合式生命周期与选项式的对应](https://cordis.234.wiki/cards/f2ad39de-3dda-4050-b6ad-92e80a89719b) — onMounted 对应 mounted，onUnmounted 对应 destroyed，注册位置从选项移到 setup。
- [VUE3-5.1.6 父子组件挂载顺序](https://cordis.234.wiki/cards/b162ec8a-8d4d-47e5-9f4d-fcd2057b9a15) — 父 beforeMount → 子 mounted → 父 mounted；卸载顺序相反。

## 6. 模板引用与 DOM（5 张）

- [VUE3-6.1.1 模板 ref 是什么](https://cordis.234.wiki/cards/03fb86d7-11d6-4609-a153-ccf50addf72d) — 模板 ref 通过在元素或组件上写 ref 名字，把 DOM 或组件实例放进同名 ref。
- [VUE3-6.1.2 模板 ref 获取 DOM](https://cordis.234.wiki/cards/d7f0f614-60e2-4e7d-975b-da220cd48a64) — 在元素上写 ref="inputEl"，脚本里用同名 ref 读取原生元素。
- [VUE3-6.1.3 模板 ref 获取组件实例](https://cordis.234.wiki/cards/7e2ed362-5ae8-4f6b-a63f-755f0a44194b) — 在组件上写 ref，得到子组件实例；组合式组件只暴露 defineExpose 的内容。
- [VUE3-6.1.4 defineExpose 与组件封装边界](https://cordis.234.wiki/cards/fa0f1647-de51-4871-a41b-4b79753c4986) — defineExpose 显式声明父组件可访问的成员，避免把内部实现变成公开 API。
- [VUE3-6.1.5 nextTick 是什么](https://cordis.234.wiki/cards/54d9780a-54dc-47b2-81be-2dfdee7f9edd) — nextTick 等待 DOM 更新完成后执行回调，适合依赖最新 DOM 的操作。

## 7. 组件通信（17 张）

- [VUE3-7.1.1 props 是什么](https://cordis.234.wiki/cards/9f4d5210-27a6-4f4f-9c74-a17179ce089e) — props 是父组件传给子组件的只读输入，子组件通过声明接收。
- [VUE3-7.1.2 defineProps 的运行时声明](https://cordis.234.wiki/cards/8d1f4d01-a733-4254-a0c8-71b6a2695103) — defineProps 用对象声明类型、必填与默认值，运行时可校验。
- [VUE3-7.1.3 defineProps 的类型声明](https://cordis.234.wiki/cards/f300ac2d-49c8-4767-accf-d169575b1d4b) — TS 项目可用类型字面量声明 props，编译期生成运行时声明。
- [VUE3-7.1.4 props 是只读的](https://cordis.234.wiki/cards/2a84a2fa-927b-4fb0-b0e3-eb831e82b511) — 子组件不能直接修改 props；要改就 emit 让父组件改。
- [VUE3-7.1.5 props 的默认值与必填](https://cordis.234.wiki/cards/25009db5-56fc-41cc-a1cc-8c6016a76dec) — required 控制必传，default 提供缺省值；对象默认值要用函数返回。
- [VUE3-7.2.1 自定义事件是什么](https://cordis.234.wiki/cards/ae80bbf1-ef22-4cea-9068-d061ee35ffee) — 自定义事件让子组件把变化通知父组件，父组件用 v-on 监听。
- [VUE3-7.2.2 defineEmits 的写法](https://cordis.234.wiki/cards/437d1690-d0e0-400d-af76-618bbe95a0c6) — defineEmits 声明可发出的事件，返回 emit 函数；声明后可做运行时校验。
- [VUE3-7.2.3 事件名与 v-on 的大小写](https://cordis.234.wiki/cards/9d7993c6-7bce-499b-8dd3-1abb7de07172) — 模板中监听用 kebab-case，脚本中 emit 用 camelCase，Vue 会做转换。
- [VUE3-7.3.1 v-model 在组件上展开成什么](https://cordis.234.wiki/cards/26937ced-cde2-4ba9-83f4-0e38e9eb2f05) — 组件上的 v-model 展开为 modelValue prop 与 update:modelValue 事件。
- [VUE3-7.3.2 多个 v-model 与自定义 v-model 名](https://cordis.234.wiki/cards/1496634e-90c4-4ad8-ae5a-788da3cda4ae) — v-model:name 展开为 name prop 与 update:name 事件，一个组件可有多个。
- [VUE3-7.3.3 $attrs 是什么](https://cordis.234.wiki/cards/17d38c17-7189-47ad-9f18-941c49148218) — $attrs 收集未被 props 声明的透传属性，用于包装原生元素。
- [VUE3-7.3.4 $attrs 为什么不是响应式](https://cordis.234.wiki/cards/6905b7ed-fe94-4a40-86a4-429284d0623b) — $attrs 是每次渲染重建的普通对象，不能直接修改它来驱动更新。
- [VUE3-7.3.5 inheritAttrs 与 v-bind="$attrs"](https://cordis.234.wiki/cards/ee456c18-0773-499d-b435-4cd7de3b4de4) — 关闭 inheritAttrs 后根元素不再自动继承属性，需要手动 v-bind="$attrs"。
- [VUE3-7.4.1 provide/inject 的边界](https://cordis.234.wiki/cards/d270b53e-9a96-4ede-9557-102c72082ba1) — provide/inject 解决祖先到后代的依赖传递，不替代全局状态管理。
- [VUE3-7.4.2 provide 的值如何保持响应式](https://cordis.234.wiki/cards/9487986a-8d5f-497c-b2a0-dcb8317c7128) — provide 一个 ref 或 reactive 对象，后代修改或读取时才保持响应式连接。
- [VUE3-7.4.3 mitt 事件总线](https://cordis.234.wiki/cards/4a6046fe-252f-467b-a6e4-f7a53279911a) — mitt 提供 on/emit/off 的发布订阅，用于跨层级非父子通信。
- [VUE3-7.4.4 $refs 与 $parent 为什么不推荐](https://cordis.234.wiki/cards/a590efe1-3bc4-4fd2-8450-3370c5a0f909) — 直接访问父实例或子实例会绕过 props/emit 契约，重构后容易断。

## 8. 插槽（4 张）

- [VUE3-8.1.1 插槽是什么](https://cordis.234.wiki/cards/7f3c831f-2687-4ea5-a2de-276eb7708f5f) — 插槽让父组件向子组件的固定位置插入内容，内容在父作用域编译。
- [VUE3-8.1.2 具名插槽](https://cordis.234.wiki/cards/dcd28422-6357-4b81-a7cb-b8296fbd4707) — 具名插槽用 name 区分多个插入点，父组件用 #name 填充。
- [VUE3-8.1.3 作用域插槽](https://cordis.234.wiki/cards/a0a385ec-06ab-47f2-ba61-8890044a2d10) — 作用域插槽把子组件的数据作为 slot props 传给父组件的插槽内容。
- [VUE3-8.1.4 $slots 判断插槽是否存在](https://cordis.234.wiki/cards/f5a68827-8327-4c89-b0b3-201591936481) — $slots 暴露父组件传入的插槽，用来决定是否渲染默认内容。

## 9. 组合式复用（4 张）

- [VUE3-9.1.1 自定义 hooks 是什么](https://cordis.234.wiki/cards/e4ee053e-5a88-4292-8d08-26eab4665190) — 自定义 hook 是封装响应式状态与副作用的普通函数，约定 use 开头。
- [VUE3-9.1.2 hooks 的调用时机](https://cordis.234.wiki/cards/37d13f47-d895-4e25-bee6-e84980ef2b41) — hook 必须在 setup 同步执行阶段调用，生命周期注册才属于当前组件。
- [VUE3-9.1.3 hooks 的清理责任](https://cordis.234.wiki/cards/448b2173-c6ca-4950-8d4a-366a88414745) — hook 内部创建的定时器、监听器与订阅要由 hook 自己清理。
- [VUE3-9.1.4 hooks 与 mixin 的区别](https://cordis.234.wiki/cards/bf8a6cc8-5770-4f4e-a97c-b45a8577eafb) — hooks 显式返回与显式依赖，mixin 隐式合并选项、来源难追踪。

## 10. 模板与工程化（5 张）

- [VUE3-10.1.1 模板插值](https://cordis.234.wiki/cards/9486870c-6227-4032-af67-e55c69ad3c18) — {{ }} 把表达式结果作为文本输出，并做 HTML 转义。
- [VUE3-10.1.2 v-bind 与 v-on](https://cordis.234.wiki/cards/66eeeb27-a468-4091-a7f5-67780cff9b00) — v-bind 绑定属性，v-on 绑定事件，各有 : 与 @ 简写。
- [VUE3-10.2.1 单文件组件的三块](https://cordis.234.wiki/cards/cbe20a73-4e79-4a98-b6a6-2bf4cb40df51) — SFC 由 template、script、style 三块组成，由构建工具编译。
- [VUE3-10.2.2 scoped 样式](https://cordis.234.wiki/cards/00c7d61e-6226-4142-bf65-bcbe0dd0c689) — style scoped 给元素加唯一属性，把选择器限制在当前组件。
- [VUE3-10.2.3 Vite 项目入口](https://cordis.234.wiki/cards/32f0c1c6-c362-4188-a280-8099735bb5e0) — Vite 用 index.html 作为入口，加载 module 脚本，再由 createApp 挂载。

## 阅读方式

- 按编号顺序读：编号系列对应「入口 → 响应式 → 派生 → 监听 → 生命周期 → 模板引用 → 通信 → 插槽 → 复用 → 工程化」的学习顺序。
- 每张卡都有「概念 / 最小示例 / 边界与常见错误 / 项目落点 / 自测」五段，可以先做自测再读正文。
- 项目落点指向 `vue-learning-lab/starters/` 下的四套 API 调试台，覆盖等级见项目覆盖表。

## 维护约定

- 编号即身份：新卡只能追加新编号，不能改旧编号或复用已删除编号。
- 正文改动后用「保存并存版本」生成新版本（如 1.1、2.0），不覆盖旧版本。
- 覆盖等级与 `project_refs` 由 `vue-learning-lab/scripts/scan-coverage.mjs` 扫描源码 `@card/@impl/@demo/@todo` 标记后回填。
- 旧 `vue` 容器的 18 篇笔记只作事实来源，不再更新，也不与新容器建立父子关系。
