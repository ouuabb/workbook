import { readSource } from './source.js'

/**
 * Vue 3 单点课程。
 *
 * 课程顺序来自 inbox/Vue3/hello_vue3 的原始练习。
 * 代码直接读取 source/ 下的文件，注释原样保留；每节只替换一个知识点。
 */
export const lessons = [
  {
    slug: 'setup-basics',
    chapter: '01',
    phase: '基础篇',
    day: 1,
    title: 'setup 与 data/methods 的边界',
    point: 'setup 在 beforeCreate 之前执行，没有 this；旧选项可以读 setup 的返回值，setup 不能读旧选项。',
    subtitle: 'setup 的执行时机与 this',
    duration: 30,
    level: '基础',
    summary: '先看执行顺序，再看 this。Person.vue 和 Test1.vue 分别演示这两条边界。',
    tags: ['setup', 'this', 'data'],
    concepts: [
      {
        title: 'setup 先执行，旧选项后执行',
        body: 'Vue 3 先调用 setup，再初始化 data 和 methods。setup 没有 this，因此不能读取 data。data 和 methods 可以通过 this 读取 setup 返回的值。'
      }
    ],
    code: {
      label: 'Test1.vue · setup 与 data/methods',
      lang: 'vue',
      source: readSource('setup/test1-data-methods.vue')
    },
    practice: { title: '给 setup 补一个只读变量' },
    pitfalls: [
      '在 setup 里写 this.name。setup 没有组件实例，运行时会报错。',
      '把普通变量当成响应式数据。修改普通变量不会触发视图更新。'
    ]
  },
  {
    slug: 'setup-sugar',
    chapter: '02',
    phase: '基础篇',
    day: 1,
    title: 'script setup 与组件命名',
    point: 'script setup 把顶层变量和函数自动暴露给模板；显式命名组件时，再加一个普通 script 或使用插件。',
    subtitle: 'setup 语法糖与 name',
    duration: 30,
    level: '基础',
    summary: 'Test2 使用两个 script，Test3 使用插件。两种写法都能命名组件。',
    tags: ['script setup', '组件名'],
    concepts: [
      {
        title: '语法糖省掉 return',
        body: 'script setup 是编译时语法糖。顶层绑定直接进入模板，不需要 return。组件名默认取文件名；要显式命名时，可以再写一个普通 script，或使用 vite-plugin-vue-setup-extend。'
      }
    ],
    code: {
      label: 'Test2.vue · 两个 script',
      lang: 'vue',
      source: readSource('setup/test2-sugar.vue')
    },
    practice: { title: '给组件加上显式名称' },
    pitfalls: [
      '在两个 script 中混用不同的 lang。两个 script 的语言属性要保持一致。',
      '在 script setup 里写 export default。语法糖会与普通 script 的默认导出冲突。'
    ]
  },
  {
    slug: 'ref-basic',
    chapter: '03',
    phase: '基础篇',
    day: 1,
    title: 'ref 声明响应式数据',
    point: 'ref 把值装进带 .value 的盒子。脚本读写 .value，模板自动解包。',
    subtitle: '基本类型与 .value',
    duration: 30,
    level: '基础',
    summary: 'ref 是最常用的响应式入口。先分清脚本里的 .value 和模板里的自动解包。',
    tags: ['ref', '.value'],
    concepts: [
      {
        title: 'ref 是一个响应式盒子',
        body: 'ref 接收任意值，返回一个 Ref 对象。脚本里通过 .value 读写；模板由编译器自动解包。基本类型和对象都能放进 ref。'
      }
    ],
    code: {
      label: 'Test4.vue · ref 基本类型',
      lang: 'vue',
      source: readSource('reactivity/test4-ref.vue')
    },
    practice: { title: '给年龄加一个重置按钮' },
    pitfalls: [
      '在模板里写 count.value。模板已经解包，再取 .value 会得到 undefined。',
      '把 ref 当普通变量重新赋值。只有修改 .value，响应式盒子才会更新。'
    ]
  },
  {
    slug: 'reactive',
    chapter: '04',
    phase: '基础篇',
    day: 1,
    title: 'reactive 与深层响应',
    point: 'reactive 只接收对象，返回 Proxy。对象、数组和嵌套属性都能被追踪。',
    subtitle: '对象、数组与深层代理',
    duration: 30,
    level: '基础',
    summary: 'reactive 适合成组出现的字段。它的响应性挂在代理对象上，不在属性名上。',
    tags: ['reactive', 'Proxy'],
    concepts: [
      {
        title: 'reactive 只处理对象',
        body: 'reactive 用 Proxy 包住整个对象。读取属性时登记依赖，修改属性时触发更新。嵌套对象也会被递归代理。基本类型不能直接传给 reactive。'
      }
    ],
    code: {
      label: 'Test5.vue · 对象、数组与深层属性',
      lang: 'vue',
      source: readSource('reactivity/test5-reactive.vue')
    },
    practice: { title: '给数组加一条新数据' },
    pitfalls: [
      '把基本类型传给 reactive。reactive 只接收对象，传入数字不会得到响应式数据。',
      '整体替换 reactive 变量。模板仍指向旧代理，新的普通对象不会自动接管。'
    ]
  },
  {
    slug: 'ref-vs-reactive',
    chapter: '05',
    phase: '基础篇',
    day: 1,
    title: 'ref 与 reactive 的边界',
    point: 'ref 可包基本类型和对象；reactive 只包对象。reactive 重新赋值会丢响应，ref 整体替换仍可追踪。',
    subtitle: '.value、整体替换与自动解包',
    duration: 35,
    level: '基础',
    summary: '两种响应式工具都能用。选择前先看数据类型，再看是否需要整体替换。',
    tags: ['ref', 'reactive', '解包'],
    concepts: [
      {
        title: '响应性依附在哪里',
        body: 'reactive 的响应性依附在代理对象上。重新赋值会让变量指向新对象，旧代理失去连接。ref 把值放在 .value 中，整体替换 .value 仍由 Ref 对象接管。Ref 作为 reactive 的属性时会自动解包。'
      }
    ],
    code: {
      label: 'Test6.vue · ref 声明对象',
      lang: 'vue',
      source: readSource('reactivity/test6-ref-object.vue')
    },
    practice: { title: '用两种方式替换对象' },
    pitfalls: [
      '用 reactive 后直接写 person = { ... }。模板仍读取旧代理。',
      '在 reactive 对象里嵌套 ref 后继续写 .value。Proxy 会自动解包这个 ref。'
    ]
  },
  {
    slug: 'torefs',
    chapter: '06',
    phase: '基础篇',
    day: 1,
    title: 'toRefs 与 toRef',
    point: '直接解构 reactive 会丢响应；toRefs 把每个属性变成 ref，toRef 只取一个属性。',
    subtitle: '解构赋值与响应式链接',
    duration: 30,
    level: '基础',
    summary: '解构本身没有错。错在解构后拿到的是普通值，不再是代理对象的属性访问。',
    tags: ['toRefs', 'toRef', '解构'],
    concepts: [
      {
        title: '解构会复制值',
        body: '从 Proxy 解构属性时，变量只保存当时的属性值。toRefs 把每个属性包装成 ref；这些 ref 仍指向原对象。toRef 用于单个属性。'
      }
    ],
    code: {
      label: 'Test8.vue · toRefs 与 toRef',
      lang: 'vue',
      source: readSource('reactivity/test8-torefs.vue')
    },
    practice: { title: '比较直接解构与 toRefs' },
    pitfalls: [
      '直接解构后修改普通变量，再期待原对象变化。',
      '对 toRefs 的结果忘记写 .value。脚本里它仍然是 ref。'
    ]
  },
  {
    slug: 'computed',
    chapter: '07',
    phase: '基础篇',
    day: 1,
    title: 'computed 计算属性',
    point: 'computed 根据依赖自动计算并缓存；只读写法传函数，可写写法传 get/set。',
    subtitle: '缓存、只读与可写',
    duration: 30,
    level: '基础',
    summary: '模板只负责展示结果。把推导过程放进 computed，模板就能保持简单。',
    tags: ['computed', '缓存'],
    concepts: [
      {
        title: '依赖不变，就不重算',
        body: 'computed 返回一个 Ref 对象。依赖变化时重新计算，依赖不变时复用缓存。只读 computed 接收 getter；可写 computed 接收 get 和 set。'
      }
    ],
    code: {
      label: 'Test9.vue · 只读与可写 computed',
      lang: 'vue',
      source: readSource('computed/test9.vue')
    },
    practice: { title: '把姓名拼接改成可写 computed' },
    pitfalls: [
      '在 computed 的 getter 里修改其他状态。getter 只负责计算。',
      '在模板里写复杂表达式。表达式越长，越应该抽成 computed。'
    ]
  },
  {
    slug: 'watch',
    chapter: '08',
    phase: '基础篇',
    day: 1,
    title: 'watch 精确监听',
    point: 'watch 监听 ref、reactive、getter 或数组；回调拿到新旧值，返回函数可以停止监听。',
    subtitle: '数据源、deep 与停止监听',
    duration: 35,
    level: '基础',
    summary: 'watch 适合有明确数据源的副作用。对象内部变化和整体替换，要走不同的监听方式。',
    tags: ['watch', 'deep', 'getter'],
    concepts: [
      {
        title: '先选数据源，再选配置',
        body: 'ref 默认监听 .value 的变化。reactive 默认深度监听。监听对象属性时用 getter；需要内部变化时再加 deep。停止函数用于释放监听。'
      }
    ],
    code: {
      label: 'Test10.vue · 四种数据源',
      lang: 'vue',
      source: readSource('watch/test10.vue')
    },
    practice: { title: '监听一个对象属性' },
    pitfalls: [
      '直接监听 reactive 对象，却期待旧值是新旧不同的对象。它始终是同一个代理。',
      '忘记调用 watch 返回的停止函数。组件卸载前不再需要的监听会继续存在。'
    ]
  },
  {
    slug: 'watch-effect',
    chapter: '09',
    phase: '基础篇',
    day: 1,
    title: 'watchEffect 自动收集依赖',
    point: 'watchEffect 立即执行一次，自动收集回调里用到的响应式数据。',
    subtitle: '立即执行与自动依赖',
    duration: 25,
    level: '基础',
    summary: 'watchEffect 不写数据源。它关心的是回调执行时读了什么。',
    tags: ['watchEffect', '副作用'],
    concepts: [
      {
        title: '读到什么，就监听什么',
        body: 'watchEffect 会立即执行回调，并在执行过程中收集依赖。依赖变化后再次执行。它拿不到旧值，也不适合需要精确控制数据源的场景。'
      }
    ],
    code: {
      label: 'Test11.vue · watchEffect',
      lang: 'vue',
      source: readSource('watch/test11-effect.vue')
    },
    practice: { title: '把 watch 改成 watchEffect' },
    pitfalls: [
      '在 watchEffect 里修改它自己读取的数据。这样容易形成循环。',
      '需要旧值时使用 watchEffect。它不提供旧值，应该改用 watch。'
    ]
  },
  {
    slug: 'lifecycle',
    chapter: '10',
    phase: '基础篇',
    day: 1,
    title: '生命周期钩子',
    point: 'setup 对应 beforeCreate 和 created；其余钩子用 onMounted、onUnmounted 等函数注册。',
    subtitle: '挂载、更新与卸载',
    duration: 30,
    level: '基础',
    summary: '生命周期函数在特定时机执行。组合式 API 把注册动作放进 setup，把清理逻辑放在一起。',
    tags: ['生命周期', 'onMounted'],
    concepts: [
      {
        title: '在 setup 里注册',
        body: 'setup 运行时，组件还没有挂载。onMounted、onUpdated 和 onUnmounted 等函数在这里注册回调。Vue 2 的 beforeCreate 和 created 合并到 setup。'
      }
    ],
    code: {
      label: 'Test15.vue · 生命周期钩子',
      lang: 'vue',
      source: readSource('lifecycle/test15.vue')
    },
    practice: { title: '给组件加卸载清理' },
    pitfalls: [
      '在 setup 外注册生命周期钩子。钩子必须在 setup 的同步执行阶段注册。',
      '只注册监听，不清理。卸载后定时器和事件监听可能继续运行。'
    ]
  },
  {
    slug: 'dom-ref',
    chapter: '11',
    phase: '组件与复用',
    day: 2,
    title: 'ref 获取 DOM 与组件实例',
    point: '模板 ref 与脚本中的同名 ref 绑定；DOM 挂载后可读；子组件实例需要 defineExpose 暴露。',
    subtitle: '模板引用与 defineExpose',
    duration: 30,
    level: '基础',
    summary: 'ref 不只保存数据，也能保存模板引用。读取时机和暴露范围是两个关键点。',
    tags: ['ref', 'DOM', 'defineExpose'],
    concepts: [
      {
        title: '先声明，再标记，后读取',
        body: '在脚本里声明 ref，在模板元素上写同名 ref。挂载完成后，ref.value 指向 DOM 元素。组件实例默认是封闭的，需要 defineExpose 暴露属性。'
      }
    ],
    code: {
      label: 'Test12.vue · 获取 DOM 与组件实例',
      lang: 'vue',
      source: readSource('refs/test12-dom.vue')
    },
    practice: { title: '让按钮读取子组件数据' },
    pitfalls: [
      '在 setup 顶层立刻读取 ref.value。此时组件还没挂载，值仍是 undefined。',
      '直接访问子组件内部变量。没有 defineExpose 的属性不会出现在实例上。'
    ]
  },
  {
    slug: 'typescript',
    chapter: '12',
    phase: '组件与复用',
    day: 2,
    title: 'TypeScript 接口与泛型',
    point: 'interface 描述对象结构，type 定义别名，泛型让函数和容器保留类型关系。',
    subtitle: 'interface、type 与泛型',
    duration: 35,
    level: '基础',
    summary: '类型不是为了写更多代码，而是为了在编辑器和编译阶段提前发现字段错误。',
    tags: ['TypeScript', 'interface', '泛型'],
    concepts: [
      {
        title: '先定义数据形状',
        body: 'interface 定义一个对象需要哪些字段。type 可以给联合类型、数组或对象起别名。泛型把类型作为参数，让同一段代码适配多种数据。'
      }
    ],
    code: {
      label: 'types/index.ts · 接口与类型别名',
      lang: 'ts',
      source: readSource('types/index.ts')
    },
    practice: { title: '给人员数据补一个类型' },
    pitfalls: [
      '用 any 绕过所有类型检查。这样会丢失编辑器提示。',
      '把 interface 和 type 的差异背成固定结论。先看当前场景需要扩展还是组合。'
    ]
  },
  {
    slug: 'props',
    chapter: '13',
    phase: '组件与复用',
    day: 2,
    title: 'props 父传子',
    point: 'defineProps 声明父组件传入的数据；TS 泛型写法可读性更好，withDefaults 负责默认值。',
    subtitle: 'defineProps、类型与默认值',
    duration: 30,
    level: '基础',
    summary: 'props 是单向数据流。父组件负责提供，子组件负责读取和展示。',
    tags: ['props', 'defineProps', 'withDefaults'],
    concepts: [
      {
        title: '声明之后，模板直接可用',
        body: 'defineProps 是编译宏，不需要 import。它接收数组或 TS 类型，返回包含所有 props 的对象。withDefaults 为可选 props 提供默认值。子组件不应修改 props。'
      }
    ],
    code: {
      label: 'Test14.vue · 父组件传递人员列表',
      lang: 'vue',
      source: readSource('props/test14.vue')
    },
    practice: { title: '给 props 加一个默认值' },
    pitfalls: [
      '在子组件里直接修改 props。数据来源会变得不可追踪。',
      '给对象或数组默认值时写普通字面量。默认值要写成工厂函数。'
    ]
  },
  {
    slug: 'hooks',
    chapter: '14',
    phase: '组件与复用',
    day: 2,
    title: '自定义 hooks',
    point: 'composable 把一组状态和方法封装成 useXxx 函数，按需返回资源。',
    subtitle: '复用状态与副作用',
    duration: 30,
    level: '基础',
    summary: '当多个组件重复同一套请求、状态和清理逻辑时，抽成 composable。',
    tags: ['composable', 'hooks', '复用'],
    concepts: [
      {
        title: '函数就是复用边界',
        body: '自定义 hook 本质上是一个普通函数。它在内部使用 ref、生命周期和请求，再把需要的数据和方法返回。调用位置放在 setup 顶层。'
      }
    ],
    code: {
      label: 'Test16.vue · 使用 useDogs',
      lang: 'vue',
      source: readSource('hooks/test16.vue')
    },
    practice: { title: '给 useDogs 增加加载状态' },
    pitfalls: [
      '在普通函数里调用 onMounted。生命周期钩子需要在 setup 的执行上下文内注册。',
      '把 hook 写成全局单例。每次调用应返回各自独立的状态。'
    ]
  },
  {
    slug: 'communication-props',
    chapter: '15',
    phase: '组件与复用',
    day: 2,
    title: '组件通信：props 与自定义事件',
    point: 'props 负责父传子，defineEmits 负责子传父；事件名由组件自己声明。',
    subtitle: '父传子、子传父与事件声明',
    duration: 35,
    level: '基础',
    summary: '先分清数据方向，再选通信方式。props 和自定义事件是最常见的一对。',
    tags: ['props', 'emit', '组件通信'],
    concepts: [
      {
        title: '数据向下，事件向上',
        body: '父组件通过 props 传数据。子组件通过 defineEmits 声明事件，再调用 emit 通知父组件。Vue 3 中，组件上的 click 只有在 defineEmits 声明后才按自定义事件处理。'
      }
    ],
    code: {
      label: 'PropsParent.vue · 通过函数 props 回传数据',
      lang: 'vue',
      source: readSource('communication/props/parent.vue')
    },
    practice: { title: '把 props 回调改成自定义事件' },
    pitfalls: [
      '在子组件里直接改父组件传入的对象。单向数据流会被破坏。',
      '触发未声明的事件。组件的事件边界不清晰，调试也更困难。'
    ]
  },
  {
    slug: 'communication-mitt',
    chapter: '16',
    phase: '组件与复用',
    day: 2,
    title: 'mitt 事件总线',
    point: 'mitt 用 on、emit、off 管理任意组件之间的事件；订阅后要在卸载时解绑。',
    subtitle: '任意组件通信',
    duration: 30,
    level: '基础',
    summary: '兄弟组件没有父子关系时，事件总线仍然是一个轻量选择。',
    tags: ['mitt', '事件总线'],
    concepts: [
      {
        title: '一个 emitter，多处订阅',
        body: '创建 emitter 后，在发送方调用 emit，在接收方用 on 订阅。事件名和参数由项目约定。组件卸载时调用 off，避免旧回调继续执行。'
      }
    ],
    code: {
      label: 'Mitt.vue · 兄弟组件通信',
      lang: 'vue',
      source: readSource('communication/mitt/mitt.vue')
    },
    practice: { title: '给 mitt 事件加解绑' },
    pitfalls: [
      '只订阅不解绑。组件卸载后，回调仍可能被触发。',
      '把 mitt 当成全局状态。它只传递事件，不保存数据。'
    ]
  },
  {
    slug: 'communication-model',
    chapter: '17',
    phase: '组件与复用',
    day: 2,
    title: 'v-model 与 $attrs',
    point: '组件上的 v-model 展开为 modelValue 和 update:modelValue；$attrs 接收未声明为 props 的属性。',
    subtitle: '双向绑定与属性透传',
    duration: 35,
    level: '基础',
    summary: 'v-model 是语法糖，$attrs 是透传通道。理解展开形式，才能写出可复用组件。',
    tags: ['v-model', '$attrs'],
    concepts: [
      {
        title: 'v-model 是 props 加事件',
        body: '父组件写 v-model，子组件接收 modelValue，再触发 update:modelValue。没有声明为 props 的属性会进入 $attrs。组件可以用 v-bind="$attrs" 把属性继续传给内部元素。'
      }
    ],
    code: {
      label: 'VModel.vue · 手写 v-model 的展开形式',
      lang: 'vue',
      source: readSource('communication/v-model/v-model.vue')
    },
    practice: { title: '给输入框组件加一个 placeholder' },
    pitfalls: [
      '子组件直接修改 modelValue。应该触发 update:modelValue。',
      '把 class 和 style 也当成普通 props。它们会进入 $attrs，并自动合并。'
    ]
  },
  {
    slug: 'communication-refs',
    chapter: '18',
    phase: '组件与复用',
    day: 2,
    title: '$refs、$parent 与 provide/inject',
    point: '模板 ref 访问子组件，$parent 访问父组件；跨层共享用 provide 和 inject。',
    subtitle: '组件实例与跨层依赖',
    duration: 35,
    level: '基础',
    summary: '这三种方式都能绕过 props。它们适合特定场景，不适合替代清晰的数据流。',
    tags: ['$refs', '$parent', 'provide', 'inject'],
    concepts: [
      {
        title: '先看层级，再选通道',
        body: '$refs 适合父组件直接调用子组件暴露的方法。$parent 让子组件访问父实例。provide/inject 用于祖孙之间共享依赖，中间组件不需要转发。'
      }
    ],
    code: {
      label: 'provide/Parent.vue · 向后代提供数据',
      lang: 'vue',
      source: readSource('communication/provide/parent.vue')
    },
    practice: { title: '让孙组件修改祖先数据' },
    pitfalls: [
      '把 provide 的数据当成全局状态。它只沿组件树向下传递。',
      '传递 ref 时写成 parentData.value。这样会传普通值，后代不再响应。'
    ]
  },
  {
    slug: 'slots',
    chapter: '19',
    phase: '组件与复用',
    day: 2,
    title: '插槽与作用域插槽',
    point: 'slot 是组件内部的内容占位；具名插槽分配位置，作用域插槽把子组件数据交给父组件渲染。',
    subtitle: '默认插槽、具名插槽与作用域插槽',
    duration: 30,
    level: '基础',
    summary: '插槽解决的是结构复用。父组件决定放什么，子组件决定放在哪里。',
    tags: ['slot', '作用域插槽'],
    concepts: [
      {
        title: '子组件提供位置，父组件提供内容',
        body: '子组件用 slot 声明占位。父组件把内容写在组件标签内。具名插槽用 name 区分位置。作用域插槽通过 slot 属性把子组件数据回传给父组件。'
      }
    ],
    code: {
      label: 'Slot.vue · 默认、具名与作用域插槽',
      lang: 'vue',
      source: readSource('communication/slots/slot.vue')
    },
    practice: { title: '给列表插槽加一个空状态' },
    pitfalls: [
      '在父组件里写 slot。slot 只能由子组件声明。',
      '作用域插槽忘记接收 slot 属性。父组件拿不到子组件回传的数据。'
    ]
  },
  {
    slug: 'router',
    chapter: '20',
    phase: '状态与路由',
    day: 2,
    title: 'Vue Router 4 路由',
    point: 'RouterLink 负责跳转，RouterView 负责渲染；路由表定义路径、组件和参数。',
    subtitle: '路由表、动态参数、query 与编程式导航',
    duration: 45,
    level: '基础',
    summary: '先把页面映射成路由，再处理参数和跳转。路由是单页应用的结构层。',
    tags: ['Vue Router', 'params', 'query'],
    concepts: [
      {
        title: '路径匹配组件',
        body: 'createRouter 创建路由器，routes 定义路径和组件。RouterLink 生成链接，RouterView 渲染匹配组件。动态参数用冒号占位，query 用对象传递。history 模式需要服务端回退到 index.html。'
      }
    ],
    code: {
      label: 'Test17.vue · RouterLink 与 RouterView',
      lang: 'vue',
      source: readSource('router/test17.vue')
    },
    practice: { title: '从列表进入详情并返回' },
    pitfalls: [
      '把 route 和 router 混用。route 是当前路由对象，router 是导航实例。',
      '在 history 模式下直接刷新子路径。服务器没有回退配置时会返回 404。'
    ]
  },
  {
    slug: 'pinia',
    chapter: '21',
    phase: '状态与路由',
    day: 2,
    title: 'Pinia 状态管理',
    point: 'defineStore 定义独立 store；state 保存数据，getters 派生数据，actions 修改数据。',
    subtitle: 'state、getters、actions 与 storeToRefs',
    duration: 45,
    level: '基础',
    summary: 'Pinia 把共享状态拆成小 store。先确定数据归属，再决定组件之间怎么共享。',
    tags: ['Pinia', 'storeToRefs', '$patch'],
    concepts: [
      {
        title: '一个 store 只管一块共享状态',
        body: 'defineStore 的第一个参数是唯一 id。state 返回初始数据，getters 类似计算属性，actions 负责修改。组件用 storeToRefs 解构 state 和 getters，方法直接从 store 调用。'
      }
    ],
    code: {
      label: 'Count.vue · 读取、修改与订阅 store',
      lang: 'vue',
      source: readSource('pinia/count.vue')
    },
    practice: { title: '把求和改成通过 action 修改' },
    pitfalls: [
      '直接解构 store 的 state。解构会丢响应式，应该使用 storeToRefs。',
      '在 getter 里修改 state。getter 只负责派生数据。'
    ]
  }
]
