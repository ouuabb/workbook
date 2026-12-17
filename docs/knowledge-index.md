# 每节课学到什么

> 按六条练习线的顺序，列出每道 active 练习对应的知识卡与核心要点。
> 要点取自对应知识卡的“概念”一段，不代替知识卡正文；请先读卡片，再做题。
> 练习 README 的“理解题”是做完后用文字回答的问题，验收标准以验收单为准。

本索引覆盖 191 道 active 练习；卡片身份、标题和链接来自 `manifest/exercises.json`，要点来自 2026-12-16 的线上知识卡快照（191 张卡的哈希均与清单一致）。

## 目录

- [vue3-core](#vue3-core)（79 题）
- [vue2-core](#vue2-core)（57 题）
- [vue-router4](#vue-router4)（16 题）
- [pinia](#pinia)（15 题）
- [vue-router3](#vue-router3)（12 题）
- [vuex](#vuex)（12 题）

## vue3-core

79 题。

### 01-setup

- **VUE3-1.1.1 setup 是什么**：setup 是组合式 API 的组件入口函数。Vue 3 在创建组件时先调用它，再进入选项式生命周期；它负责声明响应式状态、计算属性、监听器与生命周期钩子，并返回模板需要使用的成员。它解决的是「同一个功能的代码被 data/computed/methods/watch 拆散」的问题，让相关逻辑能写在一起。（[知识卡](https://cordis.234.wiki/cards/3dd48e13-afdc-4c15-a1ca-7786002a6eec) · [练习](tracks/vue3-core/stages/01-setup/setup-function/README.md)）
- **VUE3-1.1.2 setup 的执行时机**：setup 是组件实例创建过程中的第一个用户代码入口。Vue 先解析 props 和 context，再同步调用 setup，最后才执行 beforeCreate、created 等选项式钩子。此时组件实例还没有建立，模板也还没有渲染，所以 setup 处在一个「有输入、无实例、无 DOM」的窗口里。（[知识卡](https://cordis.234.wiki/cards/0b83309e-823b-4037-9ea3-c5088ae81921) · [练习](tracks/vue3-core/stages/01-setup/v3-setup-timing/README.md)）
- **VUE3-1.1.3 setup 里的 this 为什么是 undefined**：setup 里的 this 是 undefined，原因有两层：Vue 调用它时是普通函数调用，没有绑定任何调用者；而单文件组件编译出的 ES 模块默认处于严格模式，普通调用下的 this 不会退化成全局对象，只会保持 undefined。（[知识卡](https://cordis.234.wiki/cards/911d5532-9ba6-4713-ab0f-c28b4032fdca) · [练习](tracks/vue3-core/stages/01-setup/v3-setup-this-undefined/README.md)）
- **VUE3-1.1.4 setup 的返回值如何暴露给模板**：setup 返回一个普通对象，Vue 把这个对象的键放进组件的 setupState，模板渲染时就能按名字取到它们。模板里写 {{ count }}，实际查找的是返回对象里的 count；不返回的成员，模板看不见。（[知识卡](https://cordis.234.wiki/cards/1599b47f-432c-4490-a323-0981418d37a1) · [练习](tracks/vue3-core/stages/01-setup/v3-setup-return-template/README.md)）
- **VUE3-1.2.1 script setup 是什么**：<script setup> 是单文件组件的编译期语法糖。写在标签里的顶层代码会被编译进组件的 setup() 函数，编译产物的行为和手写 setup() 一致，但源码里不再出现 export default、setup() 和 return。（[知识卡](https://cordis.234.wiki/cards/20378c23-b3be-493e-9d99-a85b179f8d82) · [练习](tracks/vue3-core/stages/01-setup/v3-script-setup-basics/README.md)）
- **VUE3-1.2.2 script setup 与 setup 的区别**：两者能力等价：<script setup> 编译后仍然是一个 setup()，ref、computed、watch、生命周期钩子和组合式函数在两种写法里完全一样。区别在写法与编译产物，不在 API 本身。（[知识卡](https://cordis.234.wiki/cards/31468e14-d45d-439a-99ef-881fd85a4055) · [练习](tracks/vue3-core/stages/01-setup/v3-setup-vs-script-setup/README.md)）
- **VUE3-1.2.3 script setup 的组件名与 defineOptions**：<script setup> 没有 export default 对象，组件名不能再写成 name 选项。编译器默认用文件名推断：MyButton.vue 推断为 MyButton，index.vue 则取目录名或退化成 Index。这个名字会出现在 DevTools 组件树、递归自引用、<KeepAlive> 的 include/exclude 以及警告信息里。（[知识卡](https://cordis.234.wiki/cards/803700b1-6de7-45d3-a886-79219dc4c8b0) · [练习](tracks/vue3-core/stages/01-setup/v3-define-options-name/README.md)）

### 02-reactivity

- **VUE3-2.1.1 ref 是什么**：ref 是 Vue 3 提供的响应式容器：它把任意值装进一个带 .value 属性的对象，并让 .value 的读写经过 getter/setter，从而被依赖追踪接管。装进去的值可以是数字、字符串、布尔、null，也可以是对象与数组。（[知识卡](https://cordis.234.wiki/cards/8c06f75e-13ad-4cf2-a2b0-a1ee549827f1) · [练习](tracks/vue3-core/stages/02-reactivity/v3-ref-basics/README.md)）
- **VUE3-2.1.2 ref 的 .value 规则**：ref 返回的不是值本身，而是一个只有 value 访问器的对象。因此在脚本里读写一律走 .value：读 draftName.value，写 draftName.value = 'x'，连清空也要 draftName.value = ''。（[知识卡](https://cordis.234.wiki/cards/764c8dae-95aa-4a5c-bfed-123bbc8c8bf3) · [练习](tracks/vue3-core/stages/02-reactivity/v3-ref-value/README.md)）
- **VUE3-2.1.3 ref 在模板里自动解包**：模板里访问顶层 ref 时会自动取 .value：{{ count }}、v-model="keyword"、@click="count++" 全都不写 .value，读到的就是盒子里的值。（[知识卡](https://cordis.234.wiki/cards/b0f929a8-fea1-4cf8-8fa9-e654f8c75700) · [练习](tracks/vue3-core/stages/02-reactivity/v3-ref-template-unwrap/README.md)）
- **VUE3-2.1.4 ref 放对象时内部发生什么**：ref(obj) 不会复制对象。它把对象交给 reactive 处理，.value 里存的是 reactive 返回的代理对象。所以 ref 装对象时同时具备两种能力：.value 的整体替换，以及内部属性的深层追踪。（[知识卡](https://cordis.234.wiki/cards/ee13e6f8-2670-4d81-b335-7983058bf677) · [练习](tracks/vue3-core/stages/02-reactivity/v3-ref-object/README.md)）
- **VUE3-2.1.5 ref 在 reactive 里自动解包**：把 ref 放进 reactive 对象的属性时，读写这个属性由 reactive 的 get/set 统一接管：读时解包，写时如果原值是 ref 就写进它的 .value，并保留 ref 身份。（[知识卡](https://cordis.234.wiki/cards/c85f8dd8-2053-4cdf-a736-ee4b8d96daa7) · [练习](tracks/vue3-core/stages/02-reactivity/v3-ref-in-reactive/README.md)）
- **VUE3-2.2.1 reactive 是什么**：reactive(obj) 接收对象、数组或集合，返回一个 Proxy。读属性时在 getter 里收集依赖，写属性时在 setter 里派发更新，所以 state.theme = 'light' 能让模板重新渲染。（[知识卡](https://cordis.234.wiki/cards/811e1091-bac2-49d2-9db6-ffb328ba2775) · [练习](tracks/vue3-core/stages/02-reactivity/v3-reactive-basics/README.md)）
- **VUE3-2.2.2 reactive 只能接收对象**：reactive 的入参必须是对象或集合：Object、Array、Map、Set、WeakMap、WeakSet。因为 Proxy 的 get/set 只能挂在对象上，原始值没有属性可以拦截。（[知识卡](https://cordis.234.wiki/cards/84ca42fd-7f70-4bdc-b10b-10788c49c11a) · [练习](tracks/vue3-core/stages/02-reactivity/v3-reactive-object-only/README.md)）
- **VUE3-2.2.3 reactive 的深层代理**：reactive 默认是深层的。访问 state.a.b 时，getter 发现值还是个对象，就现场再包一层 reactive 并缓存，于是任意深度的读写都被追踪。（[知识卡](https://cordis.234.wiki/cards/09eff463-1ffa-459e-88a9-fb931751d120) · [练习](tracks/vue3-core/stages/02-reactivity/v3-reactive-deep/README.md)）
- **VUE3-2.2.4 reactive 解构为什么丢响应式**：const { count } = state 是一次普通属性读取：代理的 getter 执行、返回当前值，此后这个局部变量与代理再无关系。（[知识卡](https://cordis.234.wiki/cards/903844e4-925b-4f84-bd42-88bdacea1d59) · [练习](tracks/vue3-core/stages/02-reactivity/v3-reactive-destructure/README.md)）
- **VUE3-2.2.5 reactive 整体替换为什么丢响应式**：依赖登记在「旧代理」这个对象上。渲染时读 state.theme，effect 挂在旧代理的 dep 集合里；这也是 Vue 三件套（代理、依赖、effect）中最容易被替换打断的一环。（[知识卡](https://cordis.234.wiki/cards/c0d2f017-9fa4-49ca-870a-f95c6721fe8b) · [练习](tracks/vue3-core/stages/02-reactivity/v3-reactive-replace/README.md)）
- **VUE3-2.2.6 shallowRef 与 shallowReactive 的边界**：shallowRef(v) 只追踪 .value 被整体替换这件事，.value 里的对象不会被代理。深层改动默认不触发更新，需要时用 triggerRef(r) 手动通知。（[知识卡](https://cordis.234.wiki/cards/1232953e-e590-44dc-b7f1-2b4e17ded531) · [练习](tracks/vue3-core/stages/02-reactivity/v3-shallow-boundary/README.md)）
- **VUE3-2.3.1 ref 与 reactive 怎么选**：第一条判据看形状：只有一个值，用 ref；一组互相关联的字段，用 reactive。（[知识卡](https://cordis.234.wiki/cards/8be0fe26-9571-414b-ac85-2ab7d0fc91c1) · [练习](tracks/vue3-core/stages/02-reactivity/v3-ref-vs-reactive/README.md)）
- **VUE3-2.3.2 toRef 是什么**：toRef(source, key) 返回一个转发器式的 ref：读 .value 等于读 source[key]，写 .value 等于写 source[key]，不产生新状态。（[知识卡](https://cordis.234.wiki/cards/de5417c0-b7f5-475c-8526-0e2a4b5c082e) · [练习](tracks/vue3-core/stages/02-reactivity/v3-to-ref/README.md)）
- **VUE3-2.3.3 toRefs 是什么**：toRefs(obj) 把对象的每个属性转成 ref，返回一个普通对象；每个 ref 读写都转发到源属性，所以解构之后仍是响应式的。（[知识卡](https://cordis.234.wiki/cards/35f9f39a-2866-4fcc-83ee-2f5546419902) · [练习](tracks/vue3-core/stages/02-reactivity/v3-to-refs/README.md)）
- **VUE3-2.3.4 响应式丢失怎么排查**：排查按三层走。第一层确认数据是否还经过代理：解构、Object.assign({}, state) 浅拷贝、JSON.parse(JSON.stringify(state)) 往返、把 reactive 重赋值，都会产生普通对象。（[知识卡](https://cordis.234.wiki/cards/6faba041-ef36-4c6f-846f-7e22bc1e99c7) · [练习](tracks/vue3-core/stages/02-reactivity/v3-reactivity-debug/README.md)）

### 03-computed

- **VUE3-3.1.1 computed 是什么**：computed(fn) 返回一个只读 ref，值是 fn 根据依赖算出来的。依赖变化时它被标记为脏，下次读取才重新计算，所以既是响应式的又是惰性的。（[知识卡](https://cordis.234.wiki/cards/bbd0cc51-3919-4263-b22d-2ba61cc3012b) · [练习](tracks/vue3-core/stages/03-computed/v3-computed-basics/README.md)）
- **VUE3-3.1.2 computed 的缓存**：computed 带缓存：依赖不变时重复读取直接返回上次结果，不会重新执行 fn。普通函数（methods 或模板里直接调用的函数）则每次重渲染都执行一遍。（[知识卡](https://cordis.234.wiki/cards/439924fd-a467-41ab-85c5-a55f44632b4f) · [练习](tracks/vue3-core/stages/03-computed/v3-computed-cache/README.md)）
- **VUE3-3.1.3 computed 与 method 的区别**：computed 是值，method 是行为。computed 在模板里当属性用、带缓存；method 每次被调用都执行，适合带参数的计算和事件处理。（[知识卡](https://cordis.234.wiki/cards/0183960f-8fb1-4937-bef1-a9c7fa9400a0) · [练习](tracks/vue3-core/stages/03-computed/v3-computed-vs-method/README.md)）
- **VUE3-3.1.4 可写 computed 的 get 与 set**：可写 computed 接收 { get, set } 两个函数：get 负责读派生值，set 负责把写入转成对源状态的修改。读的时候像普通 computed，写的时候像 ref。（[知识卡](https://cordis.234.wiki/cards/1a937bb4-b476-4e8f-b3f1-e2271a5fef0f) · [练习](tracks/vue3-core/stages/03-computed/v3-writable-computed/README.md)）
- **VUE3-3.1.5 computed 的依赖追踪边界**：computed 适合“结果由已有状态推导、不需要参数”的场景。它本身不存数据，只声明「数据长什么样」，依赖变化后读取方自动拿到新结果。（[知识卡](https://cordis.234.wiki/cards/853f26f8-2b0d-4bbc-b326-c2958824789b) · [练习](tracks/vue3-core/stages/03-computed/v3-computed-deps/README.md)）

### 04-watch

- **VUE3-4.1.1 watch 是什么**：watch(source, callback, options) 在某个响应式数据变化之后执行副作用：请求、写 localStorage、操作 DOM、同步另一份状态。它把「谁变了」和「变了之后做什么」写在调用处，所以适合依赖明确、但结果不是纯计算值的场景；需要算出一个值给模板读时应该用 computed。（[知识卡](https://cordis.234.wiki/cards/c389c71e-9c84-434e-85ed-e57a3b405584) · [练习](tracks/vue3-core/stages/04-watch/v3-watch-basics/README.md)）
- **VUE3-4.1.2 watch 的四种源**：watch 的第一个参数决定「什么算变化」。Vue 3 接受四类源：ref（比较 .value 的引用是否换了）、reactive 对象（隐式深层，任何嵌套字段变化都触发，但回调里新旧值是同一个代理）、getter 函数（回调里读到哪些属性就依赖哪些，最适合对象属性）、以及由前三者组成的数组（任一变化触发，回调收到两个按序排列的数组）。此外 watchEffect 返回的 runner 也是合法源，用于「等某个副作用重跑完再做事」。（[知识卡](https://cordis.234.wiki/cards/28a8c71d-ec3c-4ff4-8039-868b0c5c9df9) · [练习](tracks/vue3-core/stages/04-watch/v3-watch-sources/README.md)）
- **VUE3-4.1.3 watch 的 new 与 old**：watch 的回调签名是 (newValue, oldValue, onCleanup)，这里先讲前两个：新值与旧值。旧值是「上一次回调时源的值」，不是「变化前一瞬间的深拷贝」，这一点决定了它能不能用。（[知识卡](https://cordis.234.wiki/cards/419a25ca-4275-4bad-8b03-27610be0ddc6) · [练习](tracks/vue3-core/stages/04-watch/v3-watch-new-old/README.md)）
- **VUE3-4.1.4 watch 的 immediate**：watch 默认惰性：建立时只在内存里登记依赖，不执行回调。{ immediate: true } 让它在建立的那一刻先同步跑一次回调，此时 newValue 是源的当前值、oldValue 是 undefined。（[知识卡](https://cordis.234.wiki/cards/2a4d3303-a5b5-4bbe-b55d-46dfd3bc58e7) · [练习](tracks/vue3-core/stages/04-watch/v3-watch-immediate/README.md)）
- **VUE3-4.1.5 watch 的 deep**：deep: true 让 watcher 递归遍历源对象，把内部每一层属性都登记成依赖：改 draft.value.url、往 draft.value.params 里 push 一行，都会触发回调。不加 deep 时，ref 只在 .value 换引用时通知，内部修改悄无声息。（[知识卡](https://cordis.234.wiki/cards/9b4f5204-d7c4-4f97-bb56-476f635ee26b) · [练习](tracks/vue3-core/stages/04-watch/v3-watch-deep/README.md)）
- **VUE3-4.1.6 watch 监听对象属性**：要监听对象的某个属性，源写成一个函数：watch(() => draft.value.url, cb)。这个函数会在依赖收集阶段被执行一次，它读到的每个响应式属性都会被登记，因此只有 url 变化才触发回调，改 draft.value.method 不会打扰它。（[知识卡](https://cordis.234.wiki/cards/f08b6205-bee6-45db-9add-cf38c2c6eb1b) · [练习](tracks/vue3-core/stages/04-watch/v3-watch-getter/README.md)）
- **VUE3-4.1.7 watch 的 flush 时机**：flush 决定回调在哪个时机执行。默认 'pre'：回调进入微任务队列，在组件重新渲染之前执行，同一轮里的多次修改合并成一次。'post' 排在渲染队列之后，等 DOM 已经更新完再执行。'sync' 则每次赋值立刻同步执行，绕开批处理。（[知识卡](https://cordis.234.wiki/cards/e7b143e4-0b9d-4e58-bb48-8fd0217ee3cf) · [练习](tracks/vue3-core/stages/04-watch/v3-watch-flush/README.md)）
- **VUE3-4.1.8 watch 的 stop 与自动停止**：watch 返回一个停止函数。在 setup、<script setup> 顶层创建的 watcher 会绑定到当前组件实例：组件卸载时框架自动调用它，不用手动清理。只有「同步执行于组件初始化期间」创建才享有这个待遇。（[知识卡](https://cordis.234.wiki/cards/4b6d8cad-3027-4ad1-b62a-847e472e5f1b) · [练习](tracks/vue3-core/stages/04-watch/v3-watch-stop/README.md)）
- **VUE3-4.2.1 watchEffect 是什么**：watchEffect(fn) 接收一个函数，注册时立刻执行一次，并在执行过程中自动收集它读到的每个响应式数据作为依赖；任何一个依赖变化，整个函数重新执行。你不需要声明监听源，也不需要回调参数。（[知识卡](https://cordis.234.wiki/cards/2646d34f-814e-41a1-bd5e-4fed2b8e6669) · [练习](tracks/vue3-core/stages/04-watch/v3-watcheffect-basics/README.md)）
- **VUE3-4.2.2 watchEffect 与 watch 的区别**：源不同：watch 显式指定监听对象——ref、getter、reactive 对象或它们的数组；watchEffect 不写源，靠回调执行时读到的响应式数据自动收集。前者「我知道要盯谁」，后者「我碰过谁就盯谁」。（[知识卡](https://cordis.234.wiki/cards/c8955ef4-93f3-487e-abd6-f5d9bf2bab74) · [练习](tracks/vue3-core/stages/04-watch/v3-watcheffect-vs-watch/README.md)）
- **VUE3-4.2.3 watchEffect 的清理函数**：watchEffect 的回调收到一个参数 onCleanup，用来注册「下一轮执行之前」「watcher 被停止时」要执行的清理：取消定时器、abort 请求、解绑事件监听。依赖变化导致重跑时，Vue 先调用上一轮注册的清理函数，再执行新一轮。（[知识卡](https://cordis.234.wiki/cards/ea0630d5-833a-40fe-84c2-f1b68f25e3e0) · [练习](tracks/vue3-core/stages/04-watch/v3-watcheffect-cleanup/README.md)）

### 05-lifecycle

- **VUE3-5.1.1 生命周期钩子是什么**：生命周期钩子是 Vue 在组件生命周期的固定节点上提供的一组注册函数：onBeforeMount、onMounted、onBeforeUpdate、onUpdated、onBeforeUnmount、onUnmounted，另外还有 onActivated、onDeactivated 与 onErrorCaptured。在 <script setup> 里调用它们，回调会被登记到当前组件实例上，组件走到那个节点时由框架调用。（[知识卡](https://cordis.234.wiki/cards/3ff41687-04b6-4b8c-b446-0172bc291459) · [练习](tracks/vue3-core/stages/05-lifecycle/v3-lifecycle-basics/README.md)）
- **VUE3-5.1.2 onMounted**：onMounted 在组件首次挂载完成、真实 DOM 已插入文档之后执行，每个实例只执行一次；被 KeepAlive 缓存后重新激活不会再次触发（那由 onActivated 负责）。它是第一个可以安全读写 DOM 的钩子。（[知识卡](https://cordis.234.wiki/cards/6a2f73cc-c67d-40db-8121-e7332aa0a40f) · [练习](tracks/vue3-core/stages/05-lifecycle/v3-onmounted/README.md)）
- **VUE3-5.1.3 onUpdated**：onUpdated 在组件因响应式数据变化重新渲染、DOM 补丁打完之后执行。首次挂载不会触发它（那是 onMounted 的位置）；它也不区分「哪个字段变了」——只要本组件发生重渲染就会执行，包括父组件传下新 props 引起的更新。（[知识卡](https://cordis.234.wiki/cards/71cd9e00-68da-43b9-834a-ec03eb1faed0) · [练习](tracks/vue3-core/stages/05-lifecycle/v3-onupdated/README.md)）
- **VUE3-5.1.4 onUnmounted 与清理**：onUnmounted 在组件实例卸载完成、DOM 已经移除之后执行，每个实例一次。被 KeepAlive 缓存的组件只会触发 onDeactivated，不会触发 onUnmounted——需要区分「离开视野」和「真正销毁」。（[知识卡](https://cordis.234.wiki/cards/48813eac-32c9-4e16-b8cd-c675e8c69791) · [练习](tracks/vue3-core/stages/05-lifecycle/v3-onunmounted/README.md)）
- **VUE3-5.1.5 组合式生命周期与选项式的对应**：组合式 API 的生命周期钩子是从 vue 导入的函数，在 setup 的同步执行阶段注册。它们靠「当前活跃组件实例」决定归属，所以必须写在组件初始化过程中：丢进 await 之后、setTimeout 里再注册，就找不到实例了。（[知识卡](https://cordis.234.wiki/cards/f2ad39de-3dda-4050-b6ad-92e80a89719b) · [练习](tracks/vue3-core/stages/05-lifecycle/v3-lifecycle-map/README.md)）
- **VUE3-5.1.6 父子组件挂载顺序**：挂载顺序是深度优先、父在最后：父 beforeMount → 父渲染 → 子 beforeMount → 子 mounted → 父 mounted。所以父组件的 onMounted 执行时，所有子组件都已经挂载完成、真实 DOM 都可访问。（[知识卡](https://cordis.234.wiki/cards/b162ec8a-8d4d-47e5-9f4d-fcd2057b9a15) · [练习](tracks/vue3-core/stages/05-lifecycle/v3-parent-child-order/README.md)）

### 06-template-ref

- **VUE3-6.1.1 模板 ref 是什么**：模板 ref 是「模板到脚本」的官方通道：在元素或组件上写 ref="名字"，在 <script setup> 里用 const 名字 = ref(null) 接住，组件挂载后这个 ref 就指向真实的 DOM 元素或组件实例。（[知识卡](https://cordis.234.wiki/cards/03fb86d7-11d6-4609-a153-ccf50addf72d) · [练习](tracks/vue3-core/stages/06-template-ref/v3-template-ref-basics/README.md)）
- **VUE3-6.1.2 模板 ref 获取 DOM**：当 ref 写在原生元素上，挂载后得到的是 HTMLElement 本身，可以直接调用浏览器 API：focus()、scrollTop、scrollIntoView()、getBoundingClientRect()、offsetHeight。（[知识卡](https://cordis.234.wiki/cards/d7f0f614-60e2-4e7d-975b-da220cd48a64) · [练习](tracks/vue3-core/stages/06-template-ref/v3-template-ref-dom-api/README.md)）
- **VUE3-6.1.3 模板 ref 获取组件实例**：把 ref 放在组件标签上，得到的是组件实例（ComponentPublicInstance），而不是 DOM。拿到实例就能调用子组件主动暴露的方法，用来触发一次「命令式动作」。（[知识卡](https://cordis.234.wiki/cards/7e2ed362-5ae8-4f6b-a63f-755f0a44194b) · [练习](tracks/vue3-core/stages/06-template-ref/v3-template-ref-component/README.md)）
- **VUE3-6.1.4 defineExpose 与组件封装边界**：<script setup> 组件默认是封闭的：父组件通过模板 ref 只能看到 defineExpose({ ... }) 里列出的成员。选项式组件没有这层墙，父组件能摸到它的 data 与 methods；组合式 API 把「公开什么」变成需要显式声明的决定。（[知识卡](https://cordis.234.wiki/cards/fa0f1647-de51-4871-a41b-4b79753c4986) · [练习](tracks/vue3-core/stages/06-template-ref/v3-define-expose-boundary/README.md)）
- **VUE3-6.1.5 nextTick 是什么**：nextTick 把回调推迟到「本轮 DOM 更新完成之后」执行，并返回 Promise。数据刚改完时同步读 DOM 拿到的是旧值，await nextTick() 之后才是新值。（[知识卡](https://cordis.234.wiki/cards/54d9780a-54dc-47b2-81be-2dfdee7f9edd) · [练习](tracks/vue3-core/stages/06-template-ref/v3-nexttick-dom-update/README.md)）

### 07-component-communication

- **VUE3-7.1.1 props 是什么**：props 是父组件传给子组件的只读输入。子组件用 defineProps 声明接收哪些字段，父组件在模板上用 attribute 传入；声明之后，props 成为组件的公开契约，比匿名透传属性更容易维护。（[知识卡](https://cordis.234.wiki/cards/9f4d5210-27a6-4f4f-9c74-a17179ce089e) · [练习](tracks/vue3-core/stages/07-component-communication/v3-props-basics/README.md)）
- **VUE3-7.1.2 defineProps 的运行时声明**：defineProps 的对象写法是运行时声明：传入一个普通对象，键是 prop 名，值是构造器或配置对象。它不需要 import，是 <script setup> 的编译器宏。（[知识卡](https://cordis.234.wiki/cards/8d1f4d01-a733-4254-a0c8-71b6a2695103) · [练习](tracks/vue3-core/stages/07-component-communication/v3-define-props-runtime/README.md)）
- **VUE3-7.1.3 defineProps 的类型声明**：TypeScript 项目可以用类型字面量或 interface 声明 props：defineProps<{ title: string }>()。编译器会据此生成等价的运行时声明，编辑器同时获得补全和类型检查。（[知识卡](https://cordis.234.wiki/cards/f300ac2d-49c8-4767-accf-d169575b1d4b) · [练习](tracks/vue3-core/stages/07-component-communication/v3-define-props-types/README.md)）
- **VUE3-7.1.4 props 是只读的**：Vue 3 用只读代理包裹 props。子组件读取没有问题，一旦赋值，开发环境会打印警告，值也不会写回父组件。这条限制对应单向数据流：谁拥有状态，谁负责修改。（[知识卡](https://cordis.234.wiki/cards/2a84a2fa-927b-4fb0-b0e3-eb831e82b511) · [练习](tracks/vue3-core/stages/07-component-communication/v3-props-readonly/README.md)）
- **VUE3-7.1.5 props 的默认值与必填**：required: true 表示父级必须传这个 prop；漏传时开发环境打印警告，但不会抛异常，渲染继续，生产构建也不校验。（[知识卡](https://cordis.234.wiki/cards/25009db5-56fc-41cc-a1cc-8c6016a76dec) · [练习](tracks/vue3-core/stages/07-component-communication/v3-props-default-required/README.md)）
- **VUE3-7.2.1 自定义事件是什么**：自定义事件是子组件向父组件汇报的通道。子组件只负责发出「发生了什么」，父组件决定接到之后改什么状态；它和 DOM 的 click 事件一样，是通知而不是调用。（[知识卡](https://cordis.234.wiki/cards/ae80bbf1-ef22-4cea-9068-d061ee35ffee) · [练习](tracks/vue3-core/stages/07-component-communication/v3-custom-events/README.md)）
- **VUE3-7.2.2 defineEmits 的写法**：defineEmits 用来声明组件会发出哪些事件。最简单的写法是数组，只列名字；需要校验载荷时写成对象，每个键对应一个校验函数或 null。（[知识卡](https://cordis.234.wiki/cards/437d1690-d0e0-400d-af76-618bbe95a0c6) · [练习](tracks/vue3-core/stages/07-component-communication/v3-define-emits/README.md)）
- **VUE3-7.2.3 事件名与 v-on 的大小写**：组件事件名区分大小写，模板里的属性名却不区分。浏览器解析 HTML 时会把 @saveDraft 小写成 @savedraft，监听器就对不上脚本里的 saveDraft 了。（[知识卡](https://cordis.234.wiki/cards/9d7993c6-7bce-499b-8dd3-1abb7de07172) · [练习](tracks/vue3-core/stages/07-component-communication/v3-event-name-case/README.md)）
- **VUE3-7.3.1 v-model 在组件上展开成什么**：组件上的 v-model 不是魔法，它展开成一个 prop 加一个事件：:modelValue 负责向下传值，@update:modelValue 负责向上通知。父级写 v-model='name'，等价于 :model-value='name' 加 @update:model-value='name = $event'。（[知识卡](https://cordis.234.wiki/cards/26937ced-cde2-4ba9-83f4-0e38e9eb2f05) · [练习](tracks/vue3-core/stages/07-component-communication/v3-component-v-model/README.md)）
- **VUE3-7.3.2 多个 v-model 与自定义 v-model 名**：带参数的 v-model:first='a' 展开成 :first='a' 加 @update:first='a = $event'。不带参数时参数名是 modelValue，所以一个组件可以同时拥有多个互不干扰的双向绑定。（[知识卡](https://cordis.234.wiki/cards/1496634e-90c4-4ad8-ae5a-788da3cda4ae) · [练习](tracks/vue3-core/stages/07-component-communication/v3-multiple-v-model/README.md)）
- **VUE3-7.3.3 $attrs 是什么**：$attrs 收集父级传下来、但没有被声明成 prop 的属性：class、style、id、data-*、aria-*，以及没有在 emits 中声明的事件监听器。（[知识卡](https://cordis.234.wiki/cards/17d38c17-7189-47ad-9f18-941c49148218) · [练习](tracks/vue3-core/stages/07-component-communication/v3-attrs-basics/README.md)）
- **VUE3-7.3.4 $attrs 为什么不是响应式**：$attrs 会随着父组件更新而更新，但它本身不是响应式代理。父级重新渲染时，子组件跟着更新，模板里读到的值是最新的；可一旦把它放进 computed 或 watch，就建立不起依赖。（[知识卡](https://cordis.234.wiki/cards/6905b7ed-fe94-4a40-86a4-429284d0623b) · [练习](tracks/vue3-core/stages/07-component-communication/v3-attrs-non-reactive/README.md)）
- **VUE3-7.3.5 inheritAttrs 与 v-bind="$attrs"**：inheritAttrs 控制“没被 props 消费的属性是否自动落到根元素”，默认是 true。设为 false 只关闭自动落点，$attrs 里的内容一点没少，仍需自己绑定。（[知识卡](https://cordis.234.wiki/cards/ee456c18-0773-499d-b435-4cd7de3b4de4) · [练习](tracks/vue3-core/stages/07-component-communication/v3-inherit-attrs-bind/README.md)）
- **VUE3-7.4.1 provide/inject 的边界**：provide 和 inject 用来跨层级传值，避免把同一个 prop 从父到子一层层往下递。祖先组件提供值，任意深度的后代都能按 key 取用，中间组件不需要知道这件事。（[知识卡](https://cordis.234.wiki/cards/d270b53e-9a96-4ede-9557-102c72082ba1) · [练习](tracks/vue3-core/stages/07-component-communication/v3-provide-inject-boundary/README.md)）
- **VUE3-7.4.2 provide 的值如何保持响应式**：provide 本身不会把普通值变成响应式。直接提供 { name: 'Lab' }，后代拿到的是当时那个对象，提供方后续替换或修改都不会通知注入方。（[知识卡](https://cordis.234.wiki/cards/9487986a-8d5f-497c-b2a0-dcb8317c7128) · [练习](tracks/vue3-core/stages/07-component-communication/v3-provide-reactive/README.md)）
- **VUE3-7.4.3 mitt 事件总线**：mitt 是一个很小的发布订阅库，不依赖 Vue。它返回一个 emitter：on 注册监听，emit 触发，off 移除。Vue 3 移除了实例上的 $on 和 $emit，跨组件广播通常就用它。（[知识卡](https://cordis.234.wiki/cards/4a6046fe-252f-467b-a6e4-f7a53279911a) · [练习](tracks/vue3-core/stages/07-component-communication/v3-mitt-event-bus/README.md)）
- **VUE3-7.4.4 $refs 与 $parent 为什么不推荐**：$refs 和 $parent 都是直接拿组件实例的逃生舱。前者向下拿子组件，后者向上找父组件，它们绕过了 props 和 emit 这条显式通道，所以耦合更隐蔽。（[知识卡](https://cordis.234.wiki/cards/a590efe1-3bc4-4fd2-8450-3370c5a0f909) · [练习](tracks/vue3-core/stages/07-component-communication/v3-refs-parent-avoid/README.md)）

### 08-slots

- **VUE3-8.1.1 插槽是什么**：插槽是组件预留的内容出口：子组件决定「放在哪」，父组件决定「放什么」。子组件只写 <slot /> 占位，父组件在自己的模板里写内容，Vue 编译后把这段内容挂到占位处。（[知识卡](https://cordis.234.wiki/cards/7f3c831f-2687-4ea5-a2de-276eb7708f5f) · [练习](tracks/vue3-core/stages/08-slots/v3-slots-basics/README.md)）
- **VUE3-8.1.2 具名插槽**：具名插槽给子组件的多个内容出口分别命名：子组件用 <slot name='header' /> 声明出口，父组件用 <template #header>…</template> 往对应出口填内容。没有名字的 <slot /> 是默认插槽，一个组件只有一个。（[知识卡](https://cordis.234.wiki/cards/dcd28422-6357-4b81-a7cb-b8296fbd4707) · [练习](tracks/vue3-core/stages/08-slots/v3-named-slots/README.md)）
- **VUE3-8.1.3 作用域插槽**：作用域插槽让子组件把内部数据带出去：子组件在出口上绑定属性 <slot name='meta' :duration='duration' />，父组件用 #meta='{ duration }' 接收。插槽内容的编译作用域仍是父组件，但数据由子组件提供。（[知识卡](https://cordis.234.wiki/cards/a0a385ec-06ab-47f2-ba61-8890044a2d10) · [练习](tracks/vue3-core/stages/08-slots/v3-scoped-slots/README.md)）
- **VUE3-8.1.4 $slots 判断插槽是否存在**：$slots 是本次渲染收到的插槽函数集合：父级传了 #footer，$slots.footer 就是函数；没传，键不存在。用它包住外层容器，可以避免空操作区、空页脚留下边框与多余间距。（[知识卡](https://cordis.234.wiki/cards/f5a68827-8327-4c89-b0b3-201591936481) · [练习](tracks/vue3-core/stages/08-slots/v3-slots-existence/README.md)）

### 09-composables

- **VUE3-9.1.1 自定义 hooks 是什么**：组合式函数（composable）是以 use 开头的普通函数，内部组合 ref、computed、watch 和生命周期钩子，返回状态与操作。它不产生 DOM，不是组件，也没有模板；useAsyncData 返回 loading、error、result 和 send、cancel，页面只负责把它接到界面上。（[知识卡](https://cordis.234.wiki/cards/e4ee053e-5a88-4292-8d08-26eab4665190) · [练习](tracks/vue3-core/stages/09-composables/v3-composable-basics/README.md)）
- **VUE3-9.1.2 hooks 的调用时机**：依赖组件实例的 composable 必须在 setup 的同步执行阶段调用。Vue 调用 setup 时设置当前实例，onMounted、onUnmounted、inject、provide 都从这个实例取上下文；setup 返回后实例上下文就被清理。（[知识卡](https://cordis.234.wiki/cards/37d13f47-d895-4e25-bee6-e84980ef2b41) · [练习](tracks/vue3-core/stages/09-composables/v3-composable-timing/README.md)）
- **VUE3-9.1.3 hooks 的清理责任**：composable 一旦创建副作用，就由它自己负责清理：定时器、事件监听、AbortController、watch 的停止函数、事件总线订阅都算。调用方不应该知道 hook 内部注册了什么，所以清理代码应和创建代码放在同一个函数里。（[知识卡](https://cordis.234.wiki/cards/448b2173-c6ca-4950-8d4a-366a88414745) · [练习](tracks/vue3-core/stages/09-composables/v3-composable-cleanup/README.md)）
- **VUE3-9.1.4 hooks 与 mixin 的区别**：mixin 是选项对象的隐式合并：组件的 data、methods、生命周期与 mixin 同名项合并，逻辑通过 this 取实例；composable 是普通函数显式返回，调用方决定解构哪些、命名成什么。前者自动注入，后者显式接线。（[知识卡](https://cordis.234.wiki/cards/bf8a6cc8-5770-4f4e-a97c-b45a8577eafb) · [练习](tracks/vue3-core/stages/09-composables/v3-composable-vs-mixin/README.md)）

### 10-template-and-sfc

- **VUE3-10.1.1 模板插值**：模板插值用双大括号把表达式结果写进文本节点：{{ path }}、{{ count + 1 }}、{{ user?.name }}。它只接受表达式，不接受语句；if、for、赋值都不能写，复杂逻辑应放进 computed 或方法。（[知识卡](https://cordis.234.wiki/cards/9486870c-6227-4032-af67-e55c69ad3c18) · [练习](tracks/vue3-core/stages/10-template-and-sfc/v3-template-interpolation/README.md)）
- **VUE3-10.1.2 v-bind 与 v-on**：v-bind 把脚本值单向绑到属性或组件 prop，简写 :；v-on 监听事件，简写 @。: 的值变化会更新 DOM，@ 把用户操作送回脚本，两者构成模板与状态之间的双向通道。（[知识卡](https://cordis.234.wiki/cards/66eeeb27-a468-4091-a7f5-67780cff9b00) · [练习](tracks/vue3-core/stages/10-template-and-sfc/v3-bind-and-on/README.md)）
- **VUE3-10.2.1 单文件组件的三块**：单文件组件把模板、逻辑、样式放进一个 .vue 文件：<template> 描述结构，<script setup> 写状态与行为，<style scoped> 写只作用于本组件的样式。浏览器不认识 .vue，由 Vite 的 Vue 插件在构建时拆成组件对象。（[知识卡](https://cordis.234.wiki/cards/cbe20a73-4e79-4a98-b6a6-2bf4cb40df51) · [练习](tracks/vue3-core/stages/10-template-and-sfc/v3-sfc-three-blocks/README.md)）
- **VUE3-10.2.2 scoped 样式**：<style scoped> 让样式只作用于当前组件。编译器给模板元素加一个唯一属性（如 data-v-7ba5bd90），并把选择器改写成 .app-panel[data-v-7ba5bd90]，于是同名类在别的组件里不受影响。（[知识卡](https://cordis.234.wiki/cards/00c7d61e-6226-4142-bf65-bcbe0dd0c689) · [练习](tracks/vue3-core/stages/10-template-and-sfc/v3-scoped-style/README.md)）
- **VUE3-10.2.3 Vite 项目入口**：Vite 项目的入口是一条链：index.html 提供挂载点与入口脚本，src/main.js 创建应用、安装插件、挂载根组件，App.vue 成为组件树根。（[知识卡](https://cordis.234.wiki/cards/32f0c1c6-c362-4188-a280-8099735bb5e0) · [练习](tracks/vue3-core/stages/10-template-and-sfc/v3-vite-entry/README.md)）

## vue2-core

57 题。

### 01-template

- **VUE2-1.1 插值表达式与文本输出**：Vue 2 用双大括号 {{ }} 把表达式的结果渲染成文本，表达式里可以写三元、算术、字符串方法，不能写语句；数据来自实例的 data、props、computed、methods 返回值；模板会随依赖变化自动更新。（[知识卡](https://cordis.234.wiki/cards/a736c961-f46b-43b4-b33d-faf116b5ff01) · [练习](tracks/vue2-core/stages/01-template/vue2-interpolation-text/README.md)）
- **VUE2-1.2 v-bind 与 v-on 的属性/事件绑定**：v-bind:attr="expr"（简写 :attr）把表达式结果绑定到 HTML 属性或组件 prop；布尔属性按真值增删；v-on:event="handler"（简写 @event）绑定事件监听；值可以是方法名、内联语句或内联调用。（[知识卡](https://cordis.234.wiki/cards/44ae6cd5-bf59-43b5-8606-dc28f5ecb198) · [练习](tracks/vue2-core/stages/01-template/vue2-bind-on/README.md)）
- **VUE2-1.3 class 与 style 绑定**：:class 的结果与静态 class 合并；值可以是字符串、对象（键为类名、值为真值）或数组；对象语法适合按状态切换：{ active: isActive, disabled: loading }。（[知识卡](https://cordis.234.wiki/cards/835a9dd8-cddc-4380-b277-41614fea838a) · [练习](tracks/vue2-core/stages/01-template/vue2-class-style/README.md)）
- **VUE2-1.4 条件渲染、列表渲染与 key**：v-if 是真条件渲染，会销毁/重建组件与事件监听；v-show 只切换 display，初始渲染都会执行；v-else-if、v-else 必须紧跟在 v-if 元素之后，中间不能插其他元素。（[知识卡](https://cordis.234.wiki/cards/efa720d3-9d28-44ec-bd6f-c4c49bce71c7) · [练习](tracks/vue2-core/stages/01-template/vue2-cond-list-key/README.md)）
- **VUE2-1.5 v-model 与表单控件**：v-model 在表单元素上是语法糖：文本用 :value + @input，复选框用 :checked + @change，下拉用 :value + @change；文本输入默认不 trim；.trim、.number、.lazy 是 Vue 2 提供的三个表单修饰符。（[知识卡](https://cordis.234.wiki/cards/9f80e3aa-00df-4e77-9881-7c32d2ebf7d5) · [练习](tracks/vue2-core/stages/01-template/vue2-v-model-form/README.md)）
- **VUE2-1.6 事件处理与修饰符**：v-on 的值可以是方法名、内联语句或内联方法调用；方法名写法会自动传入原生事件对象；事件修饰符：.stop、.prevent、.capture、.self、.once、.passive，可串联但顺序有意义。（[知识卡](https://cordis.234.wiki/cards/71ae92ed-4b94-4831-bcc0-a4a0ed12f786) · [练习](tracks/vue2-core/stages/01-template/vue2-events-modifiers/README.md)）
- **VUE2-1.7 自定义指令**：Vue 2 指令用 Vue.directive(name, options) 全局注册，或组件 directives: { name: options } 局部注册；钩子：bind、inserted、update、componentUpdated、unbind；参数为 el、binding、vnode、oldVnode。（[知识卡](https://cordis.234.wiki/cards/b5cd36a0-7e8c-4883-aa1a-aaea282d73cc) · [练习](tracks/vue2-core/stages/01-template/vue2-custom-directives/README.md)）

### 02-reactivity

- **VUE2-2.1 data 与响应式系统边界**：Vue 2 在实例初始化时用 Object.defineProperty 递归把 data 的已有属性转成 getter/setter，依赖收集发生在读取时；只有初始化时就存在的属性才是响应式的；后来 obj.newKey = 1 不会触发更新，要用 this.$set(obj, 'newKey', 1)。（[知识卡](https://cordis.234.wiki/cards/156373bb-4254-4aae-9a2d-370c017e5762) · [练习](tracks/vue2-core/stages/02-reactivity/vue2-data-reactivity/README.md)）
- **VUE2-2.2 整体替换与不可变更新**：Vue 2 侦测不到「原地改对象/数组内部」，但一定能侦测到引用替换：this.list = nextList；不可变更新指先构造新对象/新数组，再整体赋回；它让「比较引用」成为可靠的变更信号。（[知识卡](https://cordis.234.wiki/cards/d5320ff5-bd9d-41e4-8f83-0edfd7d81a12) · [练习](tracks/vue2-core/stages/02-reactivity/vue2-replace-immutable/README.md)）
- **VUE2-2.3 数组与对象的变更检测**：Vue 2 对数组的 7 个变更方法做了包裹：push、pop、shift、unshift、splice、sort、reverse；filter、map、concat、slice 返回新数组，不修改原数组，赋值回去才触发更新。（[知识卡](https://cordis.234.wiki/cards/bdc12601-5ca0-4ee7-96ef-bafadc9fe40f) · [练习](tracks/vue2-core/stages/02-reactivity/vue2-change-detection/README.md)）
- **VUE2-2.4 Object.freeze 与不可变快照**：Object.freeze(obj) 让对象不可新增/删除/修改属性；Vue 2 检测到冻结对象会跳过响应式转换以省开销；冻结适合「只读常量」：空快照、枚举表、初始种子数据；不适合需要后续修改的表单/列表。（[知识卡](https://cordis.234.wiki/cards/8bfbc026-5661-4187-a8d4-2ed56f3a21de) · [练习](tracks/vue2-core/stages/02-reactivity/vue2-object-freeze/README.md)）

### 03-computed-watch

- **VUE2-3.1 computed 是什么**：computed 声明由响应式数据推导的值；模板里像普通属性一样访问，不带括号；每个 computed 是一个惰性 watcher：依赖不变时直接返回缓存，依赖变化时标记为脏，下次读取才重算。（[知识卡](https://cordis.234.wiki/cards/2820bc10-46bd-4e58-879d-6cb000dde9b6) · [练习](tracks/vue2-core/stages/03-computed-watch/vue2-computed-basics/README.md)）
- **VUE2-3.2 computed 的缓存机制**：computed 的 getter 第一次被读取时求值，并把结果缓存；之后读取直接返回缓存，直到依赖变化；依赖变化时不会立刻重算，只是把 watcher 标记为 dirty；下一次读取才重新执行。（[知识卡](https://cordis.234.wiki/cards/c5a3c2c2-aafc-44ad-905e-7e00395b8525) · [练习](tracks/vue2-core/stages/03-computed-watch/vue2-computed-cache/README.md)）
- **VUE2-3.3 computed 与 method 的取舍**：computed 有缓存、无参数、依赖响应式数据；method 每次调用都执行、可传参、无缓存；展示「由 state 推导的值」优先 computed；需要事件参数、副作用或命令式调用时用 method。（[知识卡](https://cordis.234.wiki/cards/75bef880-04a9-4132-9879-e44eae247b46) · [练习](tracks/vue2-core/stages/03-computed-watch/vue2-computed-vs-method/README.md)）
- **VUE2-3.4 可写 computed（getter/setter）**：computed 可以写成对象：{ get() {...}, set(value) {...} }，从而支持 v-model 双向绑定；get 返回派生值；set 接收新值，通常转换为 mutation/action 调用，而不是直接改 state。（[知识卡](https://cordis.234.wiki/cards/e718555e-76e2-4d93-8714-d7d6c9cefa2e) · [练习](tracks/vue2-core/stages/03-computed-watch/vue2-writable-computed/README.md)）
- **VUE2-3.5 computed 的依赖边界与副作用**：computed 的依赖是 getter 执行时实际读取的响应式属性；条件分支里没读到的属性不会成为依赖；依赖可以是 props、data、computed、this.$route、this.$store.state/getters；这些对象由 Vue/Vuex/Vue Router 2 做了响应式处理。（[知识卡](https://cordis.234.wiki/cards/995f9734-4e09-46fc-afb5-89d80102a933) · [练习](tracks/vue2-core/stages/03-computed-watch/vue2-computed-side-effects/README.md)）
- **VUE2-3.6 watch 的基本用法**：watch 监听一个响应式来源，变化时执行回调 handler(newValue, oldValue)；值可以是方法名、对象 { handler, deep, immediate } 或方法名数组（多个handler）。（[知识卡](https://cordis.234.wiki/cards/5628d1c7-40eb-4035-8a87-f1356c3a202a) · [练习](tracks/vue2-core/stages/03-computed-watch/vue2-watch-basics/README.md)）
- **VUE2-3.7 watch 的监听源：路径、函数与数组**：字符串路径：'form.timeout' 监听嵌套属性，等价于读取 this.form.timeout；函数源：() => this.form.name 可监听任意表达式，包括 this.$route.params.id。（[知识卡](https://cordis.234.wiki/cards/0b37a9be-b852-4687-9cc4-1278318ea1e6) · [练习](tracks/vue2-core/stages/03-computed-watch/vue2-watch-sources/README.md)）
- **VUE2-3.8 watch 的 deep 监听**：deep: true 让 watcher 递归遍历对象/数组，任一嵌套属性变化都触发回调；数组的变更方法（push 等）本来就能触发；deep 主要解决对象内部字段与嵌套数组元素的变化。（[知识卡](https://cordis.234.wiki/cards/edc155dc-126e-4d95-9d6f-107aabf79023) · [练习](tracks/vue2-core/stages/03-computed-watch/vue2-watch-deep/README.md)）
- **VUE2-3.9 watch 的 immediate 与初始化时序**：immediate: true 让 watcher 在创建时立刻以当前值执行一次 handler，oldValue 为 undefined；watcher 在 initState 阶段创建，早于 created，更早于 mounted；回调里不能依赖 DOM。（[知识卡](https://cordis.234.wiki/cards/2ab284a0-d974-4a0d-ae12-d941d2f7734f) · [练习](tracks/vue2-core/stages/03-computed-watch/vue2-watch-immediate/README.md)）
- **VUE2-3.10 watch 的新旧值、异步与批处理**：同一轮事件循环里多次修改同一数据，watcher 回调默认只执行一次（Vue 2 的异步更新队列）；回调在组件重新渲染之前执行（user watcher 先于 render watcher），所以读到的 DOM 仍是旧的，需要 DOM 用 $nextTick。（[知识卡](https://cordis.234.wiki/cards/a3523555-4797-48c9-afc3-88b2e218df0e) · [练习](tracks/vue2-core/stages/03-computed-watch/vue2-watch-old-new-async/README.md)）

### 04-components

- **VUE2-4.1 props 是什么与单向数据流**：props 是父组件传给子组件的只读输入；子组件通过 props 选项声明，模板里像 data 一样使用；数据流单向：父 → 子。子组件想改，应 $emit 事件让父组件改，而不是直接赋值。（[知识卡](https://cordis.234.wiki/cards/ef128e31-868f-4476-85d0-dac8f34e23c8) · [练习](tracks/vue2-core/stages/04-components/vue2-props-one-way-flow/README.md)）
- **VUE2-4.2 props 的声明、类型与校验**：数组写法 props: ['value', 'disabled'] 最简单，但没有类型与默认值；生产项目用对象写法；对象写法支持 type、required、default、validator；type 可以是 String、Number、Boolean、Array、Object、Date、Function、Symbol 或自定义构造函数。（[知识卡](https://cordis.234.wiki/cards/587f2604-9ba0-40c8-bd30-3f0cba0bda30) · [练习](tracks/vue2-core/stages/04-components/vue2-props-type-validation/README.md)）
- **VUE2-4.3 props 的默认值与必填**：required: true 表示父组件必须传；缺失时开发环境告警，但组件仍会渲染（值为 undefined）；default 在未传或传 undefined 时生效；传 null 不会触发默认值。（[知识卡](https://cordis.234.wiki/cards/f9adf0c7-7752-4ea3-804f-29e613169ed2) · [练习](tracks/vue2-core/stages/04-components/vue2-props-required-default/README.md)）
- **VUE2-4.4 prop 只读与子组件回传**：prop 只读是约定 + 开发期警告，不是运行时冻结；对象/数组内部仍可被修改；子组件要改数据，标准路径是 $emit 一个新值，由父组件更新自己的 data/store，再流回 prop。（[知识卡](https://cordis.234.wiki/cards/9d9ff2b9-11e3-421c-bd28-054ed7969db0) · [练习](tracks/vue2-core/stages/04-components/vue2-prop-readonly-emit/README.md)）
- **VUE2-4.5 自定义事件与 $emit**：子组件用 this.$emit('event-name', payload) 触发自定义事件；父组件用 @event-name="handler" 监听；事件名是大小写敏感的字符串：$emit('myEvent') 必须用 @myEvent 监听；但 HTML 模板会把属性名转小写，所以推荐统一用 kebab-case（$emit('my-event') + @my-event）。（[知识卡](https://cordis.234.wiki/cards/741432fb-e38e-47d9-96b9-f764bb9c5048) · [练习](tracks/vue2-core/stages/04-components/vue2-custom-event-emit/README.md)）
- **VUE2-4.6 组件上的 v-model**：组件 v-model="x" 在 Vue 2 默认展开为 :value="x" + @input="x = $event"；子组件必须声明 value prop，并在需要更新时 $emit('input', next)。（[知识卡](https://cordis.234.wiki/cards/2aeab453-c4b9-4b5c-b9c0-975895ae3ac4) · [练习](tracks/vue2-core/stages/04-components/vue2-component-v-model/README.md)）
- **VUE2-4.7 $attrs 与透传属性**：父组件传给子组件、但没有声明为 prop 的属性会进入 this.$attrs（Vue 2.4+）；默认情况下这些属性会自动加到子组件根元素上；要控制落点需 inheritAttrs: false + v-bind="$attrs"。（[知识卡](https://cordis.234.wiki/cards/f89d50a3-b1d8-4f74-9621-66fb857d5aaa) · [练习](tracks/vue2-core/stages/04-components/vue2-attrs-fallthrough/README.md)）
- **VUE2-4.8 inheritAttrs 与多根节点限制**：Vue 2 组件必须只有一个根元素；多根节点会编译/运行时报错（Vue 3 才支持 Fragment）；inheritAttrs: true（默认）会把未声明为 prop 的属性自动加到根元素。（[知识卡](https://cordis.234.wiki/cards/9fb9b705-eadc-49ef-84f6-58cf229d7ffc) · [练习](tracks/vue2-core/stages/04-components/vue2-inherit-attrs-single-root/README.md)）
- **VUE2-4.9 $refs 与 $parent/$children**：ref="name" 在原生元素上得到 DOM 节点，在组件上得到组件实例；通过 this.$refs.name 访问；$refs 不是响应式的，且只有在渲染完成后才有值；在 mounted 之前或 v-if 为假时为 undefined。（[知识卡](https://cordis.234.wiki/cards/fbeb7010-0f73-4b42-a9f8-6c0ce9fe83b4) · [练习](tracks/vue2-core/stages/04-components/vue2-refs-parent-children/README.md)）
- **VUE2-4.10 组件注册：全局组件与局部组件**：局部注册：在组件选项 components: { MyLayout, MyButton } 中声明，只在该组件模板可用；全局注册：Vue.component('app-button', MyButton)，必须在 new Vue 之前，之后所有组件都能用。（[知识卡](https://cordis.234.wiki/cards/e1cc63ef-35fd-47b1-9216-6283996122b7) · [练习](tracks/vue2-core/stages/04-components/vue2-component-registration/README.md)）

### 05-lifecycle

- **VUE2-5.1 生命周期总览**：Vue 2 实例生命周期：beforeCreate → created → beforeMount → mounted → beforeUpdate → updated → beforeDestroy → destroyed；beforeCreate 时 data/props/methods 尚未初始化；created 时数据可用但 DOM 未挂载。（[知识卡](https://cordis.234.wiki/cards/e06ff80c-f841-4fc4-b151-4075967c600c) · [练习](tracks/vue2-core/stages/05-lifecycle/vue2-lifecycle-overview/README.md)）
- **VUE2-5.2 mounted 与 DOM 就绪**：mounted 在组件首次渲染的 DOM 插入父节点后调用；此时 $el、$refs 可用；子组件的 mounted 先于父组件触发；父组件的 mounted 里可以认为子组件已挂载。（[知识卡](https://cordis.234.wiki/cards/4deb0a93-4f16-4f61-bc63-709b61674bf3) · [练习](tracks/vue2-core/stages/05-lifecycle/vue2-mounted-dom-ready/README.md)）
- **VUE2-5.3 updated 与避免更新循环**：beforeUpdate 在数据变化后、虚拟 DOM 重新渲染前调用；updated 在重新渲染并打补丁后调用；只有组件实际重新渲染才会触发；父组件更新但子组件 props 未变时，子组件不一定触发。（[知识卡](https://cordis.234.wiki/cards/3e9f1b22-ec83-4173-b780-083821b68e10) · [练习](tracks/vue2-core/stages/05-lifecycle/vue2-updated-avoid-loop/README.md)）
- **VUE2-5.4 beforeDestroy 与资源清理**：beforeDestroy 在实例销毁前调用，此时 this 仍可用；适合清理定时器、事件监听、事件总线订阅、第三方实例；destroyed 在销毁后调用，子组件也已销毁；不要再访问 DOM 或触发父组件事件。（[知识卡](https://cordis.234.wiki/cards/ed3776e6-05dd-475a-82fa-71000d7a638c) · [练习](tracks/vue2-core/stages/05-lifecycle/vue2-before-destroy-cleanup/README.md)）
- **VUE2-5.5 取消请求与竞态处理**：fetch 用 AbortController 取消；controller.abort() 会让 promise 以 AbortError 拒绝；组件销毁或发起新请求前，应 abort 上一个请求，避免「旧响应后到覆盖新状态」。（[知识卡](https://cordis.234.wiki/cards/517dca85-7e18-4b57-8a42-c2a88ba21f18) · [练习](tracks/vue2-core/stages/05-lifecycle/vue2-cancel-request-race/README.md)）
- **VUE2-5.6 父子组件的生命周期顺序**：创建/挂载：父 beforeCreate → 父 created → 父 beforeMount → 子创建与挂载 → 子 mounted → 父 mounted；更新：父 beforeUpdate → 子 beforeUpdate → 子 updated → 父 updated。（[知识卡](https://cordis.234.wiki/cards/6830fdac-8d51-4526-b665-94cc9c756ddd) · [练习](tracks/vue2-core/stages/05-lifecycle/vue2-parent-child-lifecycle-order/README.md)）
- **VUE2-5.7 $nextTick 与更新队列**：Vue 2 的 DOM 更新是异步批处理的：数据变化后不会立刻改 DOM，而是把 watcher 推入队列，在微任务里 flush；this.$nextTick(cb) 在本次 DOM 更新完成后执行 cb；不传 cb 时返回 Promise（2.1+）。（[知识卡](https://cordis.234.wiki/cards/803e6cfb-2b6e-4ece-9785-23cef41fa051) · [练习](tracks/vue2-core/stages/05-lifecycle/vue2-next-tick-update-queue/README.md)）

### 06-refs

- **VUE2-6.1 ref 获取 DOM 节点**：在原生元素上写 ref="name"，this.$refs.name 得到该 DOM 元素；$refs 在渲染完成后填充；mounted 之前、v-if 为假、v-for 未渲染时都可能是 undefined。（[知识卡](https://cordis.234.wiki/cards/0073ae68-f552-4b56-bcb6-ea30cfb1ae57) · [练习](tracks/vue2-core/stages/06-refs/vue2-ref-dom-node/README.md)）
- **VUE2-6.2 ref 获取组件实例**：在组件标签上写 ref="panel"，this.$refs.panel 得到子组件实例，可访问其 data、computed、methods；组件 ref 适合命令式调用：刷新、滚动、聚焦、播放动画；不适合日常数据传递。（[知识卡](https://cordis.234.wiki/cards/0eac969c-f24b-49fb-bea7-065269558135) · [练习](tracks/vue2-core/stages/06-refs/vue2-ref-component-instance/README.md)）
- **VUE2-6.3 ref 的封装边界与替代方案**：ref 会穿透组件封装，让父组件依赖子组件内部结构；能用 props/events 表达的关系不要用 ref；需要暴露能力时，子组件提供语义化方法（focus、validate、reset），而不是让父组件拿 $refs.inner 自己操作。（[知识卡](https://cordis.234.wiki/cards/3ce73de4-3ba5-4b21-b266-4b6271a46035) · [练习](tracks/vue2-core/stages/06-refs/vue2-ref-encapsulation-boundary/README.md)）

### 07-provide-inject

- **VUE2-7.1 provide / inject 跨层注入**：祖先组件用 provide 提供值，任意深度的后代用 inject 注入，跳过中间层 props；Vue 2 的 provide 是对象或返回对象的函数；inject 可以是字符串数组或 { key: { from, default } }。（[知识卡](https://cordis.234.wiki/cards/6ab2a3e5-d3ae-41e0-8100-7145fd9caa82) · [练习](tracks/vue2-core/stages/07-provide-inject/vue2-provide-inject-basic/README.md)）
- **VUE2-7.2 让 provide 的值保持响应式**：Vue 2 的 provide 本身不会把普通值变成响应式；它只是把对象引用传给后代；若提供的是响应式对象（data、Vuex state、Vue.observable 对象），后代读取其属性仍会收集依赖。（[知识卡](https://cordis.234.wiki/cards/a944a9b0-1851-4a45-b7bc-369e27421223) · [练习](tracks/vue2-core/stages/07-provide-inject/vue2-provide-reactive-observable/README.md)）
- **VUE2-7.3 事件总线（EventBus）**：事件总线是一个空的 Vue 实例：export const bus = new Vue()，用 $on/$emit/$off 通信；适合「通知类」跨组件消息：toast、全局快捷键、刷新指令；不适合承载业务状态。（[知识卡](https://cordis.234.wiki/cards/90dd73dd-8bca-405b-9bfb-ba60a64f0d90) · [练习](tracks/vue2-core/stages/07-provide-inject/vue2-event-bus/README.md)）
- **VUE2-7.4 inject 的默认值、命名冲突与调试**：inject 的完整写法是 { 本地名: { from: '提供名', default: 值或工厂函数 } }，简写为数组时本地名与提供名相同；默认值只在「整条祖先链都没有提供该 key」时使用；祖先提供了 undefined 也算提供，不会回落到默认值。（[知识卡](https://cordis.234.wiki/cards/76273cd7-f89b-478b-9108-bd50f51d2e23) · [练习](tracks/vue2-core/stages/07-provide-inject/vue2-inject-defaults-conflicts/README.md)）

### 08-slots-dynamic

- **VUE2-8.1 插槽基础与后备内容**：<slot> 是内容分发出口；父组件写在子组件标签内的内容会替换 <slot>；<slot> 内部的内容是后备内容，父组件没传时才显示。（[知识卡](https://cordis.234.wiki/cards/89157e63-9644-4921-9a7c-a99a54e1a324) · [练习](tracks/vue2-core/stages/08-slots-dynamic/vue2-slot-default-fallback/README.md)）
- **VUE2-8.2 具名插槽**：子组件用 <slot name="footer"> 声明具名出口；没有 name 的是默认插槽；父组件 Vue 2.6+ 用 <template v-slot:footer>...</template>；只有默认插槽可简写 v-slot。（[知识卡](https://cordis.234.wiki/cards/f8e0bdfd-8d20-41de-9291-29b5a4c01fad) · [练习](tracks/vue2-core/stages/08-slots-dynamic/vue2-slot-named/README.md)）
- **VUE2-8.3 作用域插槽**：子组件在 <slot :row="row" :index="index"> 上把数据「传回」父组件，父组件用 v-slot:default="slotProps" 接收；作用域插槽让父组件决定渲染方式，子组件只负责数据与结构。（[知识卡](https://cordis.234.wiki/cards/76d68ebf-0817-4cb6-9b28-0d129dbcbb10) · [练习](tracks/vue2-core/stages/08-slots-dynamic/vue2-slot-scoped/README.md)）
- **VUE2-8.4 动态组件与 keep-alive**：<component :is="currentView"> 按变量切换组件；is 可以是组件名、组件选项对象或异步组件；<keep-alive> 包裹动态组件时缓存实例，切换回来保留状态；被缓存组件多出 activated/deactivated。（[知识卡](https://cordis.234.wiki/cards/fb467e75-0314-4d5c-bb0e-a3334b167dbd) · [练习](tracks/vue2-core/stages/08-slots-dynamic/vue2-dynamic-component-keep-alive/README.md)）
- **VUE2-8.5 过渡与动画**：<transition> 包裹单个元素/组件，在 v-if、v-show、动态组件切换时应用进入/离开过渡；Vue 2 自动切换的 class：v-enter、v-enter-active、v-enter-to、v-leave、v-leave-active、v-leave-to（2.1.8+）。（[知识卡](https://cordis.234.wiki/cards/42c810b1-f7b8-4c38-b4fb-ee7a7292875a) · [练习](tracks/vue2-core/stages/08-slots-dynamic/vue2-transition-animation/README.md)）

### 09-mixins-filters-plugins

- **VUE2-9.1 混入 mixin 基础**：mixins: [mixin] 把 mixin 的 data、methods、computed、生命周期合并进组件；mixin 适合复用逻辑（计时、轮询、toast、请求），不要用它复用模板结构。（[知识卡](https://cordis.234.wiki/cards/ad2a9f5a-1ed9-481a-a77f-cc5d16a4ee7d) · [练习](tracks/vue2-core/stages/09-mixins-filters-plugins/vue2-mixin-basics/README.md)）
- **VUE2-9.2 mixin 的合并规则**：data：递归合并，组件数据优先；同名键以组件为准；生命周期钩子：合并成数组，mixin 的先执行，组件的后执行。（[知识卡](https://cordis.234.wiki/cards/843b16a1-2744-49b1-a2ce-7fe9dd90c0ac) · [练习](tracks/vue2-core/stages/09-mixins-filters-plugins/vue2-mixin-merge-rules/README.md)）
- **VUE2-9.3 过滤器 filters**：Vue 2 支持 {{ value | filterName }} 与 v-bind:attr="value | filterName"；过滤器可串联、可传参；注册方式：全局 Vue.filter('name', fn)，局部 filters: { name: fn }。（[知识卡](https://cordis.234.wiki/cards/b8b9002c-00bb-4387-8439-31d6b8477fea) · [练习](tracks/vue2-core/stages/09-mixins-filters-plugins/vue2-filters/README.md)）
- **VUE2-9.4 插件与 Vue.use**：插件是一个对象/函数，暴露 install(Vue, options)；用 Vue.use(plugin, options) 安装；Vue.use 会自动去重：同一插件只安装一次；安装发生在 new Vue 之前。（[知识卡](https://cordis.234.wiki/cards/a961ee9d-475d-4b30-af81-d1b228f0379f) · [练习](tracks/vue2-core/stages/09-mixins-filters-plugins/vue2-plugin-vue-use/README.md)）

### 10-project-practice

- **VUE2-10.1 Vue 2 项目入口与 SFC 构建**：Vue 2 入口：import Vue from 'vue' → 安装插件 → new Vue({ render: h => h(App) }).$mount('#app')；SFC（.vue）由构建工具编译；Vue 2 项目通常用 Vite + @vitejs/plugin-vue2，不是 Vue 3 的 @vitejs/plugin-vue。（[知识卡](https://cordis.234.wiki/cards/93078807-4bb4-4758-a6dd-87043095e65e) · [练习](tracks/vue2-core/stages/10-project-practice/vue2-entry-sfc-build/README.md)）
- **VUE2-10.2 fetch、超时与 AbortController**：fetch 基于 Promise，网络错误才 reject；HTTP 4xx/5xx 仍 resolve，需要自己检查 response.ok；超时用 AbortController + setTimeout：到点 abort()，promise 以 AbortError 拒绝。（[知识卡](https://cordis.234.wiki/cards/f1cde485-0d89-4950-b88c-6da918fba8c0) · [练习](tracks/vue2-core/stages/10-project-practice/vue2-fetch-timeout-abort/README.md)）
- **VUE2-10.3 请求 mixin 与 URL 组装**：请求 mixin 把 loading、result、error、send、cancel 收敛到一处，视图只负责表单与展示；URL 组装：baseUrl + path + query 参数，注意 ?/& 的拼接与已有 query 的处理。（[知识卡](https://cordis.234.wiki/cards/6c6d1150-fc6e-4e4d-83a9-14c757bf2163) · [练习](tracks/vue2-core/stages/10-project-practice/vue2-request-mixin-url/README.md)）

## vue-router4

16 题。

### 01-start

- **ROUTER4-1.1 安装 Vue Router 与路由表**：常见做法是用“集中式路由表”：所有页面写在 src/router/index.js，视图组件通过 () => import(...) 懒加载。路由表是页面的总目录，也是后续守卫、meta、404 的挂载点。（[知识卡](https://cordis.234.wiki/cards/14acc6f5-d24e-476a-b0d1-c06bf8f8d978) · [练习](tracks/vue-router4/stages/01-start/install-router-table/README.md)）
- **ROUTER4-1.2 createRouter 与 history 模式**：注意：Vue Router 4 提供的是 createMemoryHistory，没有 createWebMemoryHistory 这个导出（vue-router@4.5.0 实际导出仅 createWebHistory、createWebHashHistory、createMemoryHistory 三个工厂）。需要“不碰浏览器地址栏”时用 createMemoryHistory。（[知识卡](https://cordis.234.wiki/cards/39332406-3391-4375-a565-29c1e3855586) · [练习](tracks/vue-router4/stages/01-start/create-router-history/README.md)）

### 02-routes

- **ROUTER4-2.1 动态路由与嵌套路由**：两者常一起用：地址中既含动态参数，又有层级。例如 /collections/:collectionId/requests/:requestId 有两个动态段；这类“请求详情”路由也可以写成独立顶层记录，路径结构上仍体现层级，但没有挂在集合详情的 children 下，因此不会渲染在集合详情组件内部。（[知识卡](https://cordis.234.wiki/cards/36f970c9-3a64-4055-a0ac-06f9efe0e12f) · [练习](tracks/vue-router4/stages/02-routes/dynamic-nested-routes/README.md)）
- **ROUTER4-2.2 路由记录字段全解**：路由表里每个对象是一条路由记录：path、alias 决定匹配，name 是名字，component/components/children/redirect 决定渲染，meta/props/beforeEnter 定制行为。字段不能随意混用：component 与 components 类型互斥，redirect 不能和 component/children 并列；children 要求父组件提供 RouterView，beforeEnter 对重定向无效。（[知识卡](https://cordis.234.wiki/cards/efc0fd33-ced9-4228-953f-171a0c6c63ed) · [练习](tracks/vue-router4/stages/02-routes/route-record-fields/README.md)）
- **ROUTER4-2.3 命名视图、RouterView 插槽与 meta 合并**：meta 合并：父路由与子路由的 meta 会逐层浅合并成 route.meta（子覆盖父同名键）；每个匹配记录的原始 meta 仍保留在 route.matched[i].meta。常见做法是用 meta.title 统一驱动页面标题和面包屑。（[知识卡](https://cordis.234.wiki/cards/f4166e3d-1042-4d88-9533-ea74da860459) · [练习](tracks/vue-router4/stages/02-routes/named-views-slots-meta/README.md)）

### 03-navigation

- **ROUTER4-3.1 编程式导航与懒加载**：两者经常配套出现：用户点击后先执行异步逻辑，再 router.push 到目标页；目标页的 chunk 在导航过程中下载，Vue Router 会等异步组件解析完成后才确认导航（因此首屏/切页可能等待，守卫可拦截）。（[知识卡](https://cordis.234.wiki/cards/bbea48c6-1d89-4400-ab72-95f2a5cb0145) · [练习](tracks/vue-router4/stages/03-navigation/programmatic-lazy-loading/README.md)）
- **ROUTER4-3.2 RouterLink 与 RouterView 组件 API**：这两个组件都由 app.use(router) 全局注册，模板中可直接用 <RouterLink>/<RouterView>，无需 import（若在 script 里做类型/组合式使用，仍可显式 import 它们）。它们既是“组件 API”，也是理解路由匹配、激活状态、导航行为的入口。（[知识卡](https://cordis.234.wiki/cards/f62b2928-0928-4a8d-943f-65e7afb6dc28) · [练习](tracks/vue-router4/stages/03-navigation/router-link-and-view/README.md)）

### 04-guards

- **ROUTER4-4.1 三类路由守卫**：路由守卫是在导航发生前/后插入的回调，用来做标题设置、登录/权限校验、记录不存在时改道、未保存草稿时拦截离开等；Vue Router 4 的守卫按注册位置分三类。（[知识卡](https://cordis.234.wiki/cards/1061a76e-fc78-4902-a4f6-ac5496b5cf85) · [练习](tracks/vue-router4/stages/04-guards/guard-types/README.md)）
- **ROUTER4-4.2 守卫参数 to/from/next 全解**：to/from 不是普通字符串，而是标准化后的路由对象。守卫里写 to.path 还是 to.fullPath、读 to.params 还是 to.query、判断 to.matched 还是 to.name，决定了行为是否正确。（[知识卡](https://cordis.234.wiki/cards/f6103005-fd31-483e-8217-22b980bd9a57) · [练习](tracks/vue-router4/stages/04-guards/guard-arguments/README.md)）
- **ROUTER4-4.3 组件内守卫与组合式守卫**：难点在时机：beforeRouteEnter 执行时组件实例尚未创建，不能访问 this/组件 ref；只有它能用 next(vm => {}) 在实例可用后拿 vm。beforeRouteUpdate 只在复用同一组件时触发；beforeRouteLeave 在离开当前路由记录时触发。典型应用是用 onBeforeRouteLeave 拦截未保存草稿离开，正好踩在这些时机上。（[知识卡](https://cordis.234.wiki/cards/2e8fcf73-3eca-44a9-ad87-0d557cb667e8) · [练习](tracks/vue-router4/stages/04-guards/in-component-guards/README.md)）

### 05-meta-scroll

- **ROUTER4-5.1 meta、scrollBehavior 与 404**：404：路由表末尾用通配路径兜底所有未匹配地址。Vue Router 不会自动生成 404，必须显式定义；这个路由也要参与标题、滚动和返回逻辑。404 页面可展示用户实际访问的完整路径，并提供回首页/后退。（[知识卡](https://cordis.234.wiki/cards/598c1beb-2bd4-496a-8a76-08ec04cfadcb) · [练习](tracks/vue-router4/stages/05-meta-scroll/meta-scroll-404/README.md)）
- **ROUTER4-5.2 路由 meta 与权限、动态路由**：权限通常只是路由 meta 的一种用途；即使当前页面只放 title，也可以按需扩展 requiresAuth、roles 等字段，并用 addRoute 动态添加路由。（[知识卡](https://cordis.234.wiki/cards/3c517207-3e6e-48aa-9ce0-49c4805bbd0c) · [练习](tracks/vue-router4/stages/05-meta-scroll/meta-permission-dynamic/README.md)）
- **ROUTER4-5.3 scrollBehavior 细节**：它只负责路由切换时的滚动，不替代组件内部的滚动逻辑（如代码块横向滚动、弹窗内滚动）；也不保存“每个路由的滚动位置”到持久化存储，只在浏览器历史记录的 state 中保存最近位置。（[知识卡](https://cordis.234.wiki/cards/0fa7a057-8bf8-4f5e-82a0-c0fc065c4ee0) · [练习](tracks/vue-router4/stages/05-meta-scroll/scroll-behavior/README.md)）

### 06-advanced

- **ROUTER4-6.1 路由传参：params、query、props**：Vue Router 传参有三条路径，它们解决的问题不同：三者会混在同一个页面：详情页通常 params 定资源，query 定 tab/筛选；props 只是“参数如何进组件”的接入方式，并不取代 params/query。（[知识卡](https://cordis.234.wiki/cards/44d9bbe0-1a5a-477c-b97e-cf56fbc61a9b) · [练习](tracks/vue-router4/stages/06-advanced/route-params-props/README.md)）
- **ROUTER4-6.2 路由对象（$router/$route、useRouter/useRoute、resolve）**：Vue Router 在组件里暴露两样东西，初学很容易混：实际页面通常同时需要两者：读 route.params 决定加载哪条数据，用 router.push 做 tab 切换/跳转。理解字段语义（尤其 path 与 fullPath、matched 与 meta、resolve().href 与 route.href）能避免一半路由 bug。（[知识卡](https://cordis.234.wiki/cards/d5d9f8e9-875c-48fc-a58a-99aff075e532) · [练习](tracks/vue-router4/stages/06-advanced/router-route-objects/README.md)）
- **ROUTER4-6.3 history 部署、base、404、重定向、alias 与导航失败回退**：这张卡把“路由在浏览器里能跑”推进到“部署后每个直达 URL 都能跑”，并收拾重定向、别名和失败导航这些边界：导航失败回退：router.push 可能被取消、重复、被守卫中止或抛错。要区分“正常失败”（不该弹错/跳转）与“异常失败”（提示并回退到安全页），不能一律 .catch 后就跳 404。（[知识卡](https://cordis.234.wiki/cards/29c0972d-1fc8-426f-bf5d-812422179855) · [练习](tracks/vue-router4/stages/06-advanced/history-deploy-fallback/README.md)）

## pinia

15 题。

### 01-basics

- **PINIA-1.1 Pinia 是什么**：Pinia 是 Vue 3 的官方状态管理库。它把“多个组件、多个页面都要读写的数据和修改逻辑”收进一个个 store： - state：共享的响应式数据，例如历史记录、环境列表、主题设置。 - getters：由 state 派生的只读计算值，例如过滤后的历史记录、平均耗时。 - actions：修改 state 或发起异步请求的方法，例如新增历史、切换环境。（[知识卡](https://cordis.234.wiki/cards/71e69de7-db45-46dd-86f6-623268117d50) · [练习](tracks/pinia/stages/01-basics/pinia-shared-state/README.md)）
- **PINIA-1.2 安装创建与初始化**：写业务代码前，要先回答四个初始化问题：Pinia 实例在哪创建、怎么装进应用：createPinia() 与 app.use(pinia)；store 在哪定义、什么时候真正创建：defineStore(id, ...) 只返回 useXxxStore；第一次调用 useXxxStore() 才初始化。（[知识卡](https://cordis.234.wiki/cards/09a7d020-97b7-458c-9583-63b276e437d2) · [练习](tracks/pinia/stages/01-basics/install-create-pinia/README.md)）

### 02-setup-store

- **PINIA-2.1 Setup Store 怎么写**：Setup Store 用 组合式 API 的写法 定义 store：把 defineStore 的第二个参数写成一个函数，在函数里用 ref、reactive、computed 和普通函数组织状态和逻辑，最后把它们返回。（[知识卡](https://cordis.234.wiki/cards/236850e1-5611-4556-a341-bc895638fa09) · [练习](tracks/pinia/stages/02-setup-store/setup-store-basics/README.md)）
- **PINIA-2.2 Setup Store 边界与 Options 对照**：“会用 Setup Store 写”之后，真正容易踩坑的是边界： - 哪些返回值会被 Pinia 当作 state，进入 $state 和持久化？ - $state、$patch、$reset 在 Setup Store 里哪些能用、哪些不能？ - 闭包里的变量、computed、普通函数、非响应式对象为什么不参与持久化？ - 同一个需求应该写成 Setup Store 还是 Options Store？（[知识卡](https://cordis.234.wiki/cards/66d1ecc0-43b2-41e9-acda-07bc154fa546) · [练习](tracks/pinia/stages/02-setup-store/setup-store-boundaries/README.md)）

### 03-options-store

- **PINIA-3.1 Options Store 怎么写**：Options Store 用配置对象定义 store，把“数据、派生值、修改方法”分成三个固定区块。（[知识卡](https://cordis.234.wiki/cards/d343c051-4ff1-444a-aff1-add5d60a8036) · [练习](tracks/pinia/stages/03-options-store/options-store-basics/README.md)）
- **PINIA-3.2 Options Store 的 this、state 重置与 action 互调**：Options Store 里最容易混淆的是三个“隐式上下文”问题：this 到底指什么：在 state、getters、actions 三块里的语义不同；怎么把 state 恢复初值：内置 $reset() 与手写 reset action、$patch 的边界。（[知识卡](https://cordis.234.wiki/cards/bc91d377-b002-49fe-8f23-cc530ff2bb7b) · [练习](tracks/pinia/stages/03-options-store/options-store-this-reset/README.md)）

### 04-state-getters-actions

- **PINIA-4.1 state、getters、actions 与 storeToRefs**：一个 Pinia store 由三部分组成，组件通过 useXxxStore() 拿到实例后按固定方式消费： - state：可写的响应式数据源，例如历史条目、集合列表、当前环境。 - getters：由 state 派生的只读计算值，例如过滤后的历史、统计结果、激活环境变量。 - actions：修改 state、处理异步流程的方法，例如新增历史、切换环境、保存请求。（[知识卡](https://cordis.234.wiki/cards/958ded5b-de06-4202-b9d5-8a0b43b01ac5) · [练习](tracks/pinia/stages/04-state-getters-actions/state-getters-actions-refs/README.md)）
- **PINIA-4.2 getters 与 helpers**：getter 是 store 里基于 state 的 computed：它让“过滤后的列表、总数、平均耗时、当前激活环境”这类派生数据： - 不必在多个组件里重复写计算逻辑； - 不必存成第二份 state 再手动同步； - 有缓存，依赖不变时不会重复计算； - 自动追踪依赖，state 变化时所有使用它的组件一起更新。（[知识卡](https://cordis.234.wiki/cards/7cd67ef1-dd60-4db6-a38d-a7ad6857b956) · [练习](tracks/pinia/stages/04-state-getters-actions/getters-and-helpers/README.md)）
- **PINIA-4.3 storeToRefs 与响应式边界**：Vue 3 的 reactive 对象解构后会丢失响应式，Pinia store 就是 reactive 对象。实际写业务时有三类边界要分清：解构边界：什么时候必须用 storeToRefs，为什么 action 不用；直接解构 state/getter 到底丢的是什么；写 state 的边界：直接改、深层对象修改、整体替换、$state = 赋值、$patch、$reset 各自行为。（[知识卡](https://cordis.234.wiki/cards/0d5a4e8d-f171-4f62-9700-305c36831bb9) · [练习](tracks/pinia/stages/04-state-getters-actions/store-to-refs-boundary/README.md)）

### 05-state-events

- **PINIA-5.1 $patch 与 $subscribe**：Pinia 2 没有 mutations，任何一个 action 都能直接改 state。但在两类场景里，直接逐个字段改不够好：一次改多个字段、只想通知一次：$patch 是批量更新 API。对象形式用于按字段更新，函数形式用于复杂修改（数组 splice、赋值、删除）；state 变化后要做副作用：$subscribe 订阅 store 的 state 变化，例如写入 localStorage、记录调试日志、同步到外部系统。（[知识卡](https://cordis.234.wiki/cards/75bf5240-3d81-4b3f-8c4c-b9d614238e9b) · [练习](tracks/pinia/stages/05-state-events/patch-and-subscribe/README.md)）
- **PINIA-5.2 $subscribe 与 $onAction**：PINIA-5.1 讲了 $patch 与 $subscribe 的基本配合。实际工程里还会遇到更细的问题： - $subscribe 的 mutation 有哪几种？flush 怎么影响时机？订阅什么时候会自动失效？如何确保插件里的订阅不会被提前清理？ - 想监听 action 调用（入口参数、执行后结果、异常）而不是 state 变化，该用什么？——$onAction。（[知识卡](https://cordis.234.wiki/cards/3bd5b9c3-8735-4fd1-b9d6-6835f60baa69) · [练习](tracks/pinia/stages/05-state-events/subscribe-and-on-action/README.md)）
- **PINIA-5.3 $patch 与状态快照**：持久化/导入导出会把 store 的 state 变成一份 JSON 快照，恢复时再把它变回响应式 state。这里有一组必须分清的 API： - store.$patch(obj)：按字段对象更新 state，对 plain object 递归深合并，不是数组深合并工具。 - store.$patch(fn)：拿到原 state 自由改，适合数组 splice、赋值、删除。（[知识卡](https://cordis.234.wiki/cards/e258d808-f980-4b5c-ad9e-9f8db6ee4082) · [练习](tracks/pinia/stages/05-state-events/patch-state-snapshot/README.md)）

### 06-plugins-cross-store

- **PINIA-6.1 Pinia 插件与跨 store**：单个 store 解决“一个领域的状态”；真实应用还需要两类横向能力：跨 store 协作：一个 store 的 action 需要读取或修改另一个 store（如历史记录条数依赖设置项 historyLimit）；组件同时消费多个 store；路由守卫里也要能访问 store；插件统一扩展：不想在每个 store 里重复写持久化、日志、鉴权字段，就用 pinia.use() 在 store 创建时统一注入逻辑。（[知识卡](https://cordis.234.wiki/cards/f9f940b2-ee9c-43f9-b494-e047ab061732) · [练习](tracks/pinia/stages/06-plugins-cross-store/plugin-and-cross-store/README.md)）
- **PINIA-6.2 Pinia 插件详解**：Pinia 插件是 store 创建时的全局扩展点：每个 store 第一次被 useXxxStore() 创建时，Pinia 会依次调用该 Pinia 实例上注册的所有插件，传入 { pinia, app, store, options }。（[知识卡](https://cordis.234.wiki/cards/93352567-6b51-4235-8742-bae8c9a6dd4d) · [练习](tracks/pinia/stages/06-plugins-cross-store/plugin-in-depth/README.md)）
- **PINIA-6.3 跨 store、循环依赖与项目状态流**：一个 Pinia 应用通常有多个 store：settings 管偏好、environments 管环境变量、collections 管集合与请求、history 管发送历史。由此产生四个问题：store 之间怎样调用、循环依赖怎样避免、路由守卫/组件同时用多个 store 时在哪调用、SSR 时哪些 state 要序列化。（[知识卡](https://cordis.234.wiki/cards/306fab9d-2fd6-4969-b7c0-85e70e8dfdd5) · [练习](tracks/pinia/stages/06-plugins-cross-store/cross-store-cycle-and-flow/README.md)）

## vue-router3

12 题。

### 01-start

- **ROUTER3-1.1 Vue Router 3 安装与路由表**：Vue Router 3 是 Vue 2 的官方路由库，版本线是 vue-router@3.x，与 vue@2.x 配套。它把浏览器地址映射到组件树：URL 变，页面局部换，不整页刷新；使用前要安装插件：Vue.use(VueRouter)。它注册两个全局组件 RouterLink、RouterView，并通过全局混入把 $router（路由器实例）和 $route（当前路由对象）注入每个组件。（[知识卡](https://cordis.234.wiki/cards/59372d50-9682-40fa-9ce1-771f036f9a4d) · [练习](tracks/vue-router3/stages/01-start/router3-setup-routes/README.md)）

### 02-routes

- **ROUTER3-1.2 Vue Router 3 路由记录字段全解**：Vue Router 3 的配置分两层：路由器选项（mode、base、routes、scrollBehavior 等）决定整个应用如何工作；路由记录字段（routes 每一项）决定匹配什么、渲染什么、带什么元信息和守卫。排查时先分清问题出在哪一层：地址不对看 path/name/alias/redirect，页面空看 component/components/children，取不到数据看 props，跳转被拦看 beforeEnter 与守卫。（[知识卡](https://cordis.234.wiki/cards/5b9caa49-bfe8-461a-9b54-99948cda7e01) · [练习](tracks/vue-router3/stages/02-routes/router3-record-fields/README.md)）
- **ROUTER3-2.1 动态路由与嵌套路由**：动态路由：路径里带参数段（如 /collections/:collectionId），同一组件复用，用 $route.params 或 props 读取当前参数。适合详情页、编辑页这类“结构相同、数据不同”的页面；嵌套路由：父路由组件内部再放一个 <router-view>，子路由的组件渲染在这个出口里。适合“设置页 + 页签”“后台布局 + 内容区”这类外壳相同、内部变化的页面。（[知识卡](https://cordis.234.wiki/cards/ad58b966-c581-40aa-b258-5c1d30022ed5) · [练习](tracks/vue-router3/stages/02-routes/router3-dynamic-nested-routes/README.md)）
- **ROUTER3-2.2 命名视图、嵌套 RouterView 与组件复用**：<router-view> 是一个“路由出口”。同一层级可以有多个出口：默认出口叫 default，其余用 name 命名，对应路由记录的 components 对象。典型用途是“侧边栏 + 主内容区 + 底部栏”这类同一 URL 下同时渲染多个视图的页面；嵌套 RouterView 是嵌套路由的渲染机制：父路由组件内部再放 <router-view>，子路由渲染在父组件的出口里。命名视图与嵌套可以叠加。（[知识卡](https://cordis.234.wiki/cards/3129f6ba-ec1f-472b-bc23-c44b9420ac90) · [练习](tracks/vue-router3/stages/02-routes/router3-named-views-reuse/README.md)）

### 03-navigation

- **ROUTER3-3.1 编程式导航与命名路由**：声明式导航是在模板里写 <router-link :to="...">；编程式导航是在 JS 里调用 router.push(...) 等方法，常用于提交表单后跳详情、按钮返回、守卫拦截后改道；命名路由是给路由记录设置 name。用 { name: 'collection-detail', params: { collectionId } } 导航，比手拼 '/collections/' + id 更抗路径重构，也避免特殊字符与编码问题。（[知识卡](https://cordis.234.wiki/cards/df5a39b5-e1eb-4449-9276-31ae8fec59b0) · [练习](tracks/vue-router3/stages/03-navigation/router3-programmatic-named-nav/README.md)）
- **ROUTER3-3.2 RouterLink 与 $router/$route 对象**：<router-link> 是路由感知的导航组件：渲染成 <a>（默认），自动处理点击、阻止整页刷新，并在匹配当前路由时加激活类名；<router-view> 是路由出口；$router 是路由器实例（new VueRouter() 的结果），负责发起导航；$route 是当前已激活路由的只读对象，包含 path、params、query、meta、matched 等。（[知识卡](https://cordis.234.wiki/cards/c9abd361-d02d-4e8b-b07f-7aba8116cdb7) · [练习](tracks/vue-router3/stages/03-navigation/router3-router-link-route-objects/README.md)）

### 04-guards

- **ROUTER3-4.1 三类守卫**：守卫是导航流程中的钩子，在“地址变化但组件尚未切换”时执行，用来做鉴权、数据预检、草稿保护、标题更新、滚动复位；Vue Router 3 有三类、共 7 个钩子位置。（[知识卡](https://cordis.234.wiki/cards/be240d87-dc3d-4955-bfbf-c23c9706e0e0) · [练习](tracks/vue-router3/stages/04-guards/router3-guard-types/README.md)）
- **ROUTER3-4.2 守卫参数 to/from/next 全解**：每个前置守卫收到 (to, from, next)：to 是要去的路由对象，from 是当前离开的路由对象，next 控制导航走向。next() 放行，next(false) 取消，next(location) 重定向，next(vm => ...) 仅用于 beforeRouteEnter，next(error) 交给 router.onError。Vue Router 3 必须显式调用 next，Vue Router 4 可以直接 return。（[知识卡](https://cordis.234.wiki/cards/50be307d-fd1f-4a45-9708-26e2be3eb53c) · [练习](tracks/vue-router3/stages/04-guards/router3-guard-arguments/README.md)）

### 05-meta-scroll

- **ROUTER3-5.1 mode、meta、scroll 与 404**：四个围绕导航体验的配置与约定：mode 决定 URL 用 hash 还是 history；meta 是路由自带的静态说明，用于标题、面包屑、菜单标记；scrollBehavior 决定切换页面后滚动到哪；404 是地址未匹配或业务实体不存在时的兜底页。它们经常一起出现在刷新后 404、标题不更新、返回列表时滚动到顶这些现象里。（[知识卡](https://cordis.234.wiki/cards/9d5ad718-6273-4f12-a382-c02c0f64342e) · [练习](tracks/vue-router3/stages/05-meta-scroll/router3-mode-meta-scroll-404/README.md)）

### 06-advanced

- **ROUTER3-5.2 history 模式部署、base、404、addRoutes 与动态路由**：history 模式让 URL 看起来像普通多页站点（/collections/c1），代价是服务器必须把所有未知路径回退到 index.html，否则刷新或直达会 404；base 解决部署在子路径（/console/、/app/）时的前缀问题；它要和构建工具的 base、服务器转发路径三处一致。（[知识卡](https://cordis.234.wiki/cards/30c8f1f9-54ff-429c-9502-1806631933de) · [练习](tracks/vue-router3/stages/06-advanced/router3-history-base-addroutes/README.md)）
- **ROUTER3-6.1 传参 params、query 与 props**：路由之间传值有三种正规方式：params 是路径动态段中的值（如 /collections/:collectionId）；query 是 URL ? 后面的键值对；props 把路由参数解耦为组件 props。常见误区：以为 params 刷新后仍保留（只有定义在路径里的才会）、以为 query 值是数字或布尔、以为 props: true 会把 query 传进来、用 path 跳转却期待 params 生效。（[知识卡](https://cordis.234.wiki/cards/502f15fe-9a35-4651-a02d-6af2b8e8ef9b) · [练习](tracks/vue-router3/stages/06-advanced/router3-params-query-props/README.md)）
- **ROUTER3-6.2 scrollBehavior 细节与 keep-alive/过渡下的滚动问题**：scrollBehavior(to, from, savedPosition) 是路由器的滚动钩子。导航确认后，Vue Router 3 会调用它决定滚动位置；返回 { x, y }、{ selector, offset }、savedPosition 或 falsy；实际项目常遇到三类复杂情况。（[知识卡](https://cordis.234.wiki/cards/dc0f6a31-d4ce-4c6b-a62b-d64ae5e705bb) · [练习](tracks/vue-router3/stages/06-advanced/router3-scroll-behavior-keepalive/README.md)）

## vuex

12 题。

### 01-basics

- **VUEX-1.1 Vuex 是什么**：Vuex 是 Vue 官方推荐的状态管理模式与库，面向 Vue 2 的版本是 vuex@3.x。它把跨组件共享的状态集中到一个 store 中，并以“单向数据流”约束修改方式；解决的问题：多个不相关组件要读同一份数据、不同页面要改写它时，靠 props/$emit 逐层传递会变成“事件打地鼠”；靠全局变量或多份本地副本又会出现不一致、调试困难。（[知识卡](https://cordis.234.wiki/cards/643d1983-0292-4d13-a647-545ae7af6e6b) · [练习](tracks/vuex/stages/01-basics/vuex-store-basics/README.md)）
- **VUEX-1.2 Vuex 单向数据流、严格模式、开发环境与插件**：单向数据流：视图触发 dispatch(action)（可异步）→ action commit(mutation) → mutation 同步修改 state → getters/组件响应式重算。也可以视图直接 commit，但所有 state 变更最终都必须经过 mutation；严格模式：开发期加一道保险，任何不经过 mutation 的 state 修改都会抛错；代价是深度监听 state 的性能开销，所以只开在开发环境。（[知识卡](https://cordis.234.wiki/cards/82f1819a-da28-4095-90ee-b00369cbd04c) · [练习](tracks/vuex/stages/01-basics/flow-strict-plugins/README.md)）

### 02-state

- **VUEX-2.1 state 与 mapState**：state 是 Vuex 的“唯一数据源”。store 中保存的 state 是响应式的：组件通过计算属性依赖它时，state 被 mutation 修改后组件自动重渲染；组件读取 state 有两种写法：模板/脚本里直接 this.$store.state.xxx，或用 mapState 把 state 映射为组件的计算属性。（[知识卡](https://cordis.234.wiki/cards/94469c84-36a5-433e-a709-6411a9d9c480) · [练习](tracks/vuex/stages/02-state/state-map-state/README.md)）
- **VUEX-2.2 mapState/mapGetters/mapMutations/mapActions 与命名空间写法**：Vuex 四个辅助函数把 store 映射到组件：mapState、mapGetters 映射为计算属性；mapMutations、mapActions 映射为方法。命名空间模块的类型带前缀，辅助函数支持命名空间作为第一个参数，或用 createNamespacedHelpers 生成已绑定命名空间的版本。注意命名空间参数位置、模块级 state/getters、带 payload 的调用，以及何时用 dispatch 而不是 commit。（[知识卡](https://cordis.234.wiki/cards/16e59577-6037-43c7-be18-e7780103ab26) · [练习](tracks/vuex/stages/02-state/map-helpers-namespace/README.md)）

### 03-getters-modules

- **VUEX-3.1 getters 与派生状态**：Vuex 的 getters 相当于 store 的“计算属性”：从 state（或其他 getters）推导出的值，带有缓存——依赖不变时不会重复计算，依赖变化时自动重算并通知组件；典型派生：过滤/排序后的列表、统计数量、按 id 查找、把环境 id 变成名称、判断是否默认设置、按状态筛选历史的计数。（[知识卡](https://cordis.234.wiki/cards/6a88e4b0-51af-4a77-bb99-5dd3bcf83b22) · [练习](tracks/vuex/stages/03-getters-modules/getters-derived-state/README.md)）
- **VUEX-3.2 modules、namespaced 与动态模块**：当 state 变大，把所有内容塞进一个根 store 会难以维护。Vuex 用 modules 把 store 拆成多个子模块，每个模块有自己的 state、getters、mutations、actions，可以继续嵌套；namespaced: true 让模块的 getter/mutation/action 自动加上 模块名/ 前缀，避免不同模块的同名类型冲突；state 无论是否命名空间都挂在 state.模块名 下。（[知识卡](https://cordis.234.wiki/cards/9416bc85-8896-4e8e-ae22-92dfc45dddbf) · [练习](tracks/vuex/stages/03-getters-modules/modules-dynamic-register/README.md)）

### 04-mutations-watch

- **VUEX-4.1 mutations 与 actions**：mutation 是修改 Vuex state 的唯一合法入口，必须是同步函数；action 是业务动作，可同步可异步，通过 commit 触发 mutation 来改 state；组件改状态有两条路径：同步且无需编排时直接 commit(type, payload)；包含异步、生成 id、多步提交、跨模块协作时 dispatch(type, payload)。（[知识卡](https://cordis.234.wiki/cards/cacca1bb-3ebb-486b-94ba-e6b20f24b7a6) · [练习](tracks/vuex/stages/04-mutations-watch/mutations-actions/README.md)）
- **VUEX-4.2 getters 传参、依赖与缓存；store.watch/subscribe/subscribeAction**：getters 传参：写 byId: (state) => (id) => ...，把 getter 变成查询函数；结果不缓存、每次调用重新查找；依赖与缓存：普通 getter 像 computed 一样缓存，依赖的 state/getters 变化才重算；依赖是否正确建立取决于 state 是否响应式、getter 是否每次都访问同一批字段。（[知识卡](https://cordis.234.wiki/cards/56816c95-c2ab-473b-bf42-9a0948a90204) · [练习](tracks/vuex/stages/04-mutations-watch/getter-args-watch-subscribe/README.md)）

### 05-modules-store

- **VUEX-5.1 modules 与 namespaced**：随着应用变大，一个 store 文件混杂集合、历史、环境、设置等状态会难以定位、容易冲突。Vuex 用 modules 按业务域拆分：每个模块有独立的 state/getters/mutations/actions，根 store 只做组装与少量跨模块聚合。namespaced: true 让模块的 mutation/action/getter 带模块前缀，避免通用名互相覆盖。（[知识卡](https://cordis.234.wiki/cards/e34a115a-8338-4b97-97e2-519c8a077b18) · [练习](tracks/vuex/stages/05-modules-store/modules-namespaced/README.md)）
- **VUEX-5.2 store 与 Vue 实例配合、this.$store、store 注入、组件外使用与持久化**：Vuex 3 的 store 是响应式 state 实例，必须用 new Vue({ store }) 注入根实例，内部混入把 store 挂到组件的 this.$store 上。场景：组件内读写；路由守卫、工具函数等组件外使用（直接 import 根 store，不能用 this.$store）；provide/inject 或 props 传给后代；刷新后从 localStorage 恢复。Vuex 3 没有 app.use(store)，store 必须单例。（[知识卡](https://cordis.234.wiki/cards/1d6079bf-7385-403d-8109-3779c2914963) · [练习](tracks/vuex/stages/05-modules-store/store-injection-persist/README.md)）

### 06-components-flow

- **VUEX-6.1 组件里怎么用 Vuex**：组件是 Vuex 的视图层：读取 state/getters，触发 mutation/action。常见问题：把 store 数据复制到本地 data 失去响应式；用 v-model 直接绑 Vuex state/getter 导致只读或绕过 mutation。原则：共享状态放 Vuex，纯 UI/草稿放组件 data；读用 computed（map*），写用 commit/dispatch；表单用本地副本或可写 computed，提交时写回 store。（[知识卡](https://cordis.234.wiki/cards/bdcd3cab-4f55-4381-b801-da8f9e16259d) · [练习](tracks/vuex/stages/06-components-flow/component-usage/README.md)）
- **VUEX-6.2 项目状态流**：本项目是 Vue 2 调试台，管理调试集合、请求、环境、历史记录和设置，用 Vue Router 3 导航。四个业务模块各管一域，根 store 只组装聚合；组件 dispatch action，生成 id/字段后 commit mutation；请求增删改和环境切换写历史；插件订阅 mutation 持久化到 localStorage，刷新时 hydrate；路由守卫校验实体，404 由守卫和通配路由产生；设置页导入/重置时逐模块 REPLACE_STATE 并刷新持久化。（[知识卡](https://cordis.234.wiki/cards/35ae2633-4ffd-40fb-a5c2-6499cdb58d24) · [练习](tracks/vuex/stages/06-components-flow/state-flow/README.md)）

## 后续更新

- 知识卡内容变化时，以知识卡为准更新对应条目的摘要，并同步清单中的卡片哈希后重新校验。
- 练习后新增的问答先更新对应练习的 README“理解题”和验收单；如果补充的是知识点，再追加到本索引对应练习后面。
- 不要只改本索引而不改知识卡或练习；摘要只是导读，不代替知识卡正文。
