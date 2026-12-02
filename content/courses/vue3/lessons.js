export const lessons = [
  {
    slug: 'setup-ref',
    chapter: '01',
    phase: '基础篇',
    day: 1,
    title: 'setup 与 ref：组合式 API 的入口',
    point: '用 script setup 组织组件逻辑，用 ref 包住任意值，并在脚本里通过 .value 读写。',
    subtitle: 'script setup · ref · .value 与模板解包',
    duration: 30,
    level: '基础',
    summary:
      '组合式 API 的入口只有两件事：声明状态，把它暴露给模板。先把 ref 的 .value 边界摸清，后面的 reactive、computed、watch 才有落脚点。',
    tags: ['script setup', 'ref', '响应式'],
    goals: [
      '能用 ref 声明状态，并说清脚本里 .value 与模板自动解包的区别',
      '能把状态修改收进 setup 作用域内的函数，不再依赖 this'
    ],
    project: '综合项目里所有局部输入草稿都用 ref 声明，例如列表页的筛选关键词与提交中的标志位。',
    concepts: [
      {
        title: 'ref 是一个带 .value 的响应式盒子',
        body: 'ref 接受任意类型，把它装进一个带 .value 的盒子；脚本里读写都要经过 .value，模板由编译器自动解包。它适合基本类型和需要整体替换的值，把 ref 放进对象再传递时，追踪的仍是同一个盒子。'
      }
    ],
    code: {
      label: 'CounterBox.vue · ref 与模板解包',
      lang: 'vue',
      source: `<script setup>
import { ref } from 'vue'

// ref 包住基本类型：脚本里必须写 .value，模板里自动解包
const count = ref(0)
const step = ref(2)

// 修改集中在函数里，模板只负责触发，不承担计算
function increase() {
  count.value += step.value
}

function reset() {
  count.value = 0        // 重新赋值也走 .value，视图才会更新
}
</script>

<template>
  <section class="counter-box">
    <!-- 模板里写 count，而不是 count.value -->
    <strong>{{ count }}</strong>
    <span>步长 {{ step }}</span>
    <button type="button" @click="increase">加 {{ step }}</button>
    <button type="button" @click="reset">归零</button>
  </section>
</template>`
    },
    demo: 'ReactivityLab',
    practice: {
      title: '练习：给计数器加一个只属于本地的草稿 ref',
      brief: '不引入新库，只在 ReactivityLab 里加一个 ref，亲手验证脚本与模板的 .value 边界。',
      steps: [
        '在 src/components/demos/ReactivityLab.vue 的 setup 中新增 const note = ref("")，模板里加一个 v-model 输入框和 {{ note.length }}。',
        '在脚本里补一个 resetNote()，内部写 note.value = ""，按钮绑定它；模板里仍然只写 note。',
        '在 resetNote 里分别打印 console.log(note) 与 console.log(note.value)，比较两者的类型。'
      ],
      checks: [
        '页面显示输入字符数，并随输入实时变化。',
        '点击重置后输入框清空、字符数回到 0，控制台两条日志类型不同。',
        '把模板改成 {{ note.value }} 后页面变成空白，并能解释原因。'
      ],
      answer:
        'const note = ref("") 之后，脚本里改值必须写 note.value = ""；模板由编译器自动解包，所以写 {{ note }} 就能拿到字符串。{{ note.value }} 相当于对字符串再取 .value，结果是 undefined。'
    },
    pitfalls: [
      '在模板里写 count.value：模板已经自动解包，多写一层会拿到 undefined。',
      '把 ref 当普通变量整体替换：count = 1 只改写了局部绑定，响应式盒子本身没有变化。'
    ],
    interviews: [
      {
        q: 'ref 和普通变量的区别是什么？',
        a: 'ref 返回一个带 .value 的对象，读写 .value 会触发依赖追踪与更新；普通变量赋值不会通知视图。模板对顶层 ref 自动解包。'
      },
      {
        q: '为什么组合式 API 不推荐用 this？',
        a: 'script setup 里没有组件实例上下文，状态和函数都是普通绑定，来源清晰、可静态分析，也不需要在上百个选项之间来回跳转。'
      }
    ]
  },
  {
    slug: 'reactive',
    chapter: '02',
    phase: '基础篇',
    day: 1,
    title: 'reactive 与 toRefs：对象响应式与解构边界',
    point: 'reactive 只代理对象，直接解构会丢追踪，需要解构时先用 toRefs 换成 ref。',
    subtitle: 'reactive · toRefs · 解构边界',
    duration: 30,
    level: '基础',
    summary:
      'reactive 适合成组出现的字段，但它的响应性挂在对象上，不在字段名上。把解构当成一条边界来对待，就不会再出现改了数据却不动页面的怪事。',
    tags: ['reactive', 'toRefs', '解构'],
    goals: [
      '能用 reactive 组织一组表单字段，并解释直接解构为什么会丢响应性',
      '能用 toRefs 把对象字段转成 ref 后再交给模板或子函数使用'
    ],
    project: '最后的练习册里任务表单字段互相关联，用 reactive 整体管理；需要单独传递某个字段时再走 toRefs。',
    concepts: [
      {
        title: '响应性挂在对象上，不挂在字段名上',
        body: 'reactive 用 Proxy 包住整个对象，读取属性时才登记依赖。直接解构只是复制了当时的字段值，与代理再无关系；toRefs 把每个属性转成一个指向原对象的 ref，解构后才继续可追踪。'
      }
    ],
    code: {
      label: 'ProfileForm.vue · reactive 与 toRefs',
      lang: 'vue',
      source: `<script setup>
import { reactive, toRefs } from 'vue'

// 一组字段用 reactive，避免写十几个 ref
const form = reactive({
  name: '星野',
  city: '杭州',
  bio: ''
})

// 解构前先转 ref：name / city 仍然指向 form 的属性
const { name, city } = toRefs(form)

function reset() {
  form.name = '星野'
  form.city = '杭州'
  form.bio = ''
}
</script>

<template>
  <form class="profile-form">
    <!-- name 是 ref，模板里同样自动解包 -->
    <input v-model="name" />
    <input v-model="city" />
    <textarea v-model="form.bio" rows="3" />
    <p>{{ form.name }} · {{ form.city }} · {{ form.bio.length }} 字</p>
    <button type="button" @click="reset">重置</button>
  </form>
</template>`
    },
    demo: 'ReactivityLab',
    practice: {
      title: '练习：把 表单 的一个字段解构成 ref',
      brief: '只动一个字段，对比直接解构与 toRefs 解构在输入时的差别。',
      steps: [
        '打开 src/components/demos/TemplateLab.vue，在 form 定义之后临时写 const { title } = form，并把标题输入框改成 v-model="title"。',
        '输入文字，观察依赖 form.title 的位置是否更新；再把这一行换成 toRefs(form)，重复输入做对比。',
        '确认结论后回滚这次临时改动，只在确实需要解构的组件里使用 toRefs。'
      ],
      checks: [
        '直接解构时输入框能输入，但依赖 form.title 的展示不再变化。',
        '换成 toRefs 后，输入内容立刻反映到所有读取 form.title 的位置。',
        '能说出“值被复制”与“ref 指向属性”的差别。'
      ],
      answer:
        'const { title } = toRefs(form) 得到的 title 是 ref，写入 title.value 会落到 form.title 上；直接解构拿到的是创建那一刻的字符串快照，之后与 form 再无关系。'
    },
    pitfalls: [
      '对 reactive 对象整体重新赋值：form = reactive({ ... }) 会换掉代理，旧引用全部失效。',
      'toRefs 解构出 ref 后忘了 .value：name = "新名字" 只是改本地绑定，原对象不变。'
    ],
    interviews: [
      {
        q: 'reactive 和 ref 该怎么选？',
        a: '需要整体替换、要作为参数传递或跨文件导出时用 ref；字段固定、成组编辑的表单用 reactive 更省事。边界在于是否要解构传递。'
      },
      {
        q: '为什么 toRefs 不会丢响应性？',
        a: 'toRefs 为每个属性创建一个 ref，这个 ref 的 getter 读取原对象属性，依赖仍然登记在原 Proxy 上，解构出来的 ref 只是一个新入口。'
      }
    ]
  },
  {
    slug: 'template',
    chapter: '03',
    phase: '基础篇',
    day: 1,
    title: '模板插值：表达式、绑定与安全边界',
    point: '模板只写表达式，插值默认转义；要渲染 HTML 必须显式 v-html 并自己承担消毒责任。',
    subtitle: '插值 · 表达式 · 属性绑定 · v-html 边界',
    duration: 25,
    level: '基础',
    summary:
      '模板是 state 到 UI 的声明式映射，不是第二套脚本。把表达式控制在一行以内，把分支逻辑放回 setup，模板才不会长成难以维护的业务代码。',
    tags: ['插值', '表达式', 'v-html'],
    goals: [
      '能在插值里写安全的单行表达式，并知道哪些语句不能写',
      '能判断什么时候必须用 v-html，以及为什么它需要先消毒'
    ],
    project: '最后的练习册里任务卡要在标题旁展示字数、标签与状态文案，用的都是模板表达式的最小用法。',
    concepts: [
      {
        title: '插值是转义后的文本，不是 HTML',
        body: '双大括号只接受表达式，不能写 if、for 或赋值语句；结果按文本插入，尖括号会被转义。需要渲染富文本时才用 v-html，而它不做任何消毒，来源不可信就必须先清洗。'
      }
    ],
    code: {
      label: 'TaskHeadline.vue · 表达式与 v-html 边界',
      lang: 'vue',
      source: `<script setup>
import { computed, ref } from 'vue'

const task = ref({
  title: '把筛选条件写进 URL',
  tags: ['Router', 'Query'],
  done: false
})
const rawNote = ref('<strong>来自第三方的富文本</strong>')

// 复杂判断放回脚本，模板里只留一行可读表达式
const stateText = computed(() => (task.value.done ? '已完成' : '进行中'))
const tagText = computed(() => task.value.tags.join(' / ') || '未打标签')
</script>

<template>
  <article class="task-headline">
    <h3 :title="task.title">{{ task.title }}</h3>
    <p>{{ stateText }} · {{ tagText }} · 标题 {{ task.title.length }} 字</p>

    <!-- 插值会把标签转义成普通文本，这里演示安全边界 -->
    <p class="raw">{{ rawNote }}</p>

    <!-- v-html 不做消毒：只允许渲染自己完全信任的内容 -->
    <p class="rich" v-html="rawNote"></p>
  </article>
</template>`
    },
    demo: 'TemplateLab',
    practice: {
      title: '练习：把标题长度做成带判断的表达式',
      brief: '在真实组件里加一行插值，再故意写一条语句，观察编译器的反应。',
      steps: [
        '在 src/components/demos/TemplateLab.vue 的标题下方加一行 {{ task.title.length }} 字，确认插值可以做属性访问。',
        '临时改成 {{ if (task.title) {} }}，保存后看控制台报错，理解表达式与语句的差别。',
        '把“超过 20 字标为偏长”收进 computed，模板里只保留一个三元表达式。'
      ],
      checks: [
        '标题旁出现字符数，编辑任务标题后数字同步变化。',
        '写入 if 语句时页面编译报错，能复述错误原因。',
        '标题超过 20 字时出现“偏长”标记，且模板里没有多行逻辑。'
      ],
      answer:
        '插值里可以写 a ? b : c、属性访问、方法调用这类表达式；if、for、变量声明属于语句，必须放进 setup 的函数或 computed。v-html 只用于可信内容，用户输入要先消毒。'
    },
    pitfalls: [
      '用 v-html 渲染用户输入，等于把 XSS 入口直接开在页面上。',
      '在插值里调用有副作用的方法（改 state、发请求），每次重新渲染都会再执行一次。'
    ],
    interviews: [
      {
        q: 'v-html 有什么风险？',
        a: '它把字符串按 HTML 解析，脚本与事件属性都会生效，而 Vue 不做任何消毒。渲染用户内容应使用文本插值，或先经过可信的白名单清洗。'
      },
      {
        q: '模板里能写什么？',
        a: '只能是表达式：三元、逻辑运算、属性访问、方法调用。语句要放进 setup 的函数或 computed，模板保持一行可读，才容易做静态分析。'
      }
    ]
  },
  {
    slug: 'directives',
    chapter: '04',
    phase: '基础篇',
    day: 1,
    title: '指令与事件：条件、修饰符与用户输入',
    point: 'v-if 决定节点是否存在，v-show 只切换 display；事件修饰符把 prevent、stop、self 交给编译器处理。',
    subtitle: 'v-if · v-show · 事件修饰符 · 用户输入',
    duration: 30,
    level: '基础',
    summary:
      '指令解决的是“什么时候渲染、事件怎么处理”，而不是业务规则。先按切换频率选 v-if 或 v-show，再用修饰符把浏览器的默认行为一次说清。',
    tags: ['v-if', 'v-show', '事件修饰符'],
    goals: [
      '能按切换频率与初始化成本选择 v-if 或 v-show',
      '能用 .prevent、.stop、.self、.once 处理表单与冒泡，不手写 preventDefault'
    ],
    project: '最后的练习册里筛选面板用 v-show 保留输入，弹窗用 v-if 彻底销毁，表单统一用 @submit.prevent 提交。',
    concepts: [
      {
        title: '条件渲染是成本选择，不是风格选择',
        body: 'v-if 条件为假时不渲染节点，切换要销毁重建，初始化成本高；v-show 始终渲染，只改 display，首次成本高但切换便宜。事件修饰符是编译期语法糖，等价于在回调里调用 preventDefault 或 stopPropagation。'
      }
    ],
    code: {
      label: 'FilterPanel.vue · 条件与事件修饰符',
      lang: 'vue',
      source: `<script setup>
import { ref } from 'vue'

const open = ref(true)
const keyword = ref('')
const tipSeen = ref(false)
const submitted = ref('')

// 表单提交交给修饰符，函数里不再手写 event.preventDefault()
function apply() {
  submitted.value = keyword.value.trim()
}
</script>

<template>
  <section class="filter-panel">
    <button type="button" @click="open = !open">展开 / 收起</button>

    <!-- 频繁切换用 v-show：输入内容不会因为销毁而丢失 -->
    <div v-show="open" class="panel-body">
      <form @submit.prevent="apply">
        <input v-model.trim="keyword" placeholder="关键词" />
        <button type="submit">应用筛选</button>
      </form>

      <!-- .self 只处理自己触发的事件，子元素冒泡上来不响应 -->
      <div class="hint-card" @click.self="submitted = '点了卡片空白处'">
        <button type="button" @click.stop="submitted = '点了内层按钮'">点我</button>
      </div>

      <!-- 一次性提示用 v-if：看过就销毁，不再占 DOM -->
      <p v-if="!tipSeen" class="hint">
        提示只出现一次
        <button type="button" @click.once="tipSeen = true">知道了</button>
      </p>
    </div>

    <p>当前提交：{{ submitted || '还没有提交' }}</p>
  </section>
</template>`
    },
    demo: 'TemplateLab',
    practice: {
      title: '练习：把提示区从 v-show 换成 v-if',
      brief: '在 TemplateLab 里比较两种条件渲染的 DOM 差异，再补上表单修饰符。',
      steps: [
        '打开 src/components/demos/TemplateLab.vue，把第 73 行的提示段落改成 v-if="!warned"，清空标题后点“添加任务”，观察红色错误提示出现、提示段落从 DOM 消失。',
        '用 <form @submit.prevent="addTask"> 包住新增任务的两个输入与按钮，把“添加任务”改成 type="submit"，并删掉 input 上的 @keyup.enter。',
        '在列表项里加一个嵌套点击区，分别用 .self 和 .stop 各写一次，比较日志条数。'
      ],
      checks: [
        'v-if 版本在提示隐藏后，Elements 面板里查不到该节点；v-show 版本节点仍在且带 display: none。',
        '按回车提交时页面不刷新，URL 也不出现问号参数，且只新增一条记录。',
        '点击内层按钮只产生一条日志，说明冒泡被 .stop 阻断。'
      ],
      answer:
        'v-if 切换会销毁节点，v-show 只改 display；.prevent 等价于 event.preventDefault()，.stop 等价于 stopPropagation()，.self 只在 event.target 是元素自身时触发。'
    },
    pitfalls: [
      '拿 v-show 做权限控制：节点仍在 DOM 里，数据也在，只是看不见而已。',
      '把 v-if 与 v-for 写在同一元素上，Vue 3 里 v-if 先执行，访问不到循环变量。'
    ],
    interviews: [
      {
        q: 'v-if 和 v-show 怎么取舍？',
        a: '看切换频率与初始化成本。频繁切换用 v-show，避免反复销毁重建；条件稳定、希望减少初始 DOM 用 v-if。两者都由响应式驱动。'
      },
      {
        q: '事件修饰符编译后是什么？',
        a: '编译期会把 @submit.prevent 展开成带 withModifiers 包裹的处理函数，运行时依次调用 preventDefault 等方法，不需要在处理函数里手写 event 参数。'
      }
    ]
  },
  {
    slug: 'list',
    chapter: '05',
    phase: '基础篇',
    day: 1,
    title: '列表渲染与 key：稳定身份决定 diff 质量',
    point: 'v-for 的 key 是节点身份，用索引当 key 会在增删排序时错位复用状态。',
    subtitle: 'v-for · key · 空状态 · diff',
    duration: 25,
    level: '基础',
    summary:
      '列表渲染的难点不在循环语法，而在“这一行还是不是原来那一行”。key 选对了，输入框、动画和组件内部状态才会跟着数据走，而不是跟着位置走。',
    tags: ['v-for', 'key', 'diff'],
    goals: [
      '能为列表选出稳定 key，并解释索引 key 在删除中间项时的错位问题',
      '能把空状态与列表循环分层，避免 v-for 与 v-if 写在同一元素上'
    ],
    project: '最后的练习册里任务列表、列表列和标签列表都以业务 id 作为 key，删除与排序后状态不会串行。',
    concepts: [
      {
        title: 'key 是 Vue 判断“还是不是同一个节点”的依据',
        body: '用索引当 key，删除或排序后索引整体前移，节点会被错误复用，输入框、动画、组件内部状态都可能错位；业务 id 才稳定。只有内容固定、永不重排的静态列表才可以接受索引。'
      }
    ],
    code: {
      label: 'TaskTable.vue · v-for 与稳定 key',
      lang: 'vue',
      source: `<script setup>
import { ref } from 'vue'

const tasks = ref([
  { id: 't-1', title: '读一遍响应式文档', done: true },
  { id: 't-2', title: '把 key 改成业务 id', done: false },
  { id: 't-3', title: '给列表补空状态', done: false }
])

// 删除中间项时索引会整体前移；业务 id 不会
function remove(id) {
  tasks.value = tasks.value.filter((task) => task.id !== id)
}
</script>

<template>
  <ul class="task-table">
    <!-- key 用 task.id：Vue 能稳定复用同一行，输入状态不会串 -->
    <li v-for="task in tasks" :key="task.id">
      <input v-model="task.done" type="checkbox" />
      <span :class="{ 'is-done': task.done }">{{ task.title }}</span>
      <button type="button" @click="remove(task.id)">删除</button>
    </li>

    <!-- 空状态放在循环外层，别和 v-for 挤在同一个元素上 -->
    <li v-if="!tasks.length" class="empty">列表已清空</li>
  </ul>
</template>`
    },
    demo: 'TemplateLab',
    practice: {
      title: '练习：亲手制造一次索引 key 的错位',
      brief: '在 TemplateLab 的列表里加一个不受控输入框，用索引 key 复现经典错位。',
      steps: [
        '在 src/components/demos/TemplateLab.vue 的列表项里加一个不带 v-model 的 input，仅用于观察。',
        '把 :key="task.id" 临时改成 :key="index"，在不同行输入不同文字后删除中间一项。',
        '改回 :key="task.id"，重复同样操作，比较输入框内容是否跟随任务移动。'
      ],
      checks: [
        '索引 key 版本删除后，未绑定的输入框内容留在原位置，与数据对不上。',
        '改回业务 id 后，被删项消失，其余行内容跟随数据移动。',
        '能说出为什么“纯静态列表”才可以用索引 key。'
      ],
      answer:
        'Vue 用 key 匹配新旧节点。索引变化后，原本第二行会被认成第一行，DOM 被就地复用，未绑定数据的输入状态就留在原位。业务 id 不随排序变化，节点身份才稳定。'
    },
    pitfalls: [
      '用 index 当 key 又渲染可输入控件，删除中间项后内容一定错位。',
      '把 key 写成 Math.random()：每次渲染都提示“全是新节点”，状态丢失且性能变差。'
    ],
    interviews: [
      {
        q: '为什么 v-for 不推荐用索引当 key？',
        a: '索引会随删除、插入、排序改变，Vue 无法稳定匹配节点，可能就地复用错误元素，导致组件状态错位和额外渲染。业务 id 才能表达真实身份。'
      },
      {
        q: 'v-for 里为什么 v-if 要另起一层？',
        a: 'Vue 3 中 v-if 优先级更高，先执行时拿不到 v-for 的作用域变量。正确做法是先过滤出列表，再决定循环或空状态。'
      }
    ]
  },
  {
    slug: 'form',
    chapter: '06',
    phase: '基础篇',
    day: 1,
    title: '表单 v-model：输入、选择与修饰符',
    point: 'v-model 是值绑定加事件监听的语法糖，.trim、.number、.lazy 改的是写回 state 的形态与时机。',
    subtitle: 'v-model · .trim · .number · .lazy',
    duration: 30,
    level: '基础',
    summary:
      '表单是用户输入的入口，也是最容易藏脏数据的地方。把 v-model 当成一条“控件到 state”的管道，修饰符放在管道口，校验函数就不用反复兜底。',
    tags: ['v-model', '修饰符', '表单'],
    goals: [
      '能用 v-model 覆盖文本框、数字、下拉与复选框，并说明各自绑定的属性',
      '能用 .trim 与 .number 在写回前处理输入，用 .lazy 控制同步时机'
    ],
    project: '最后的练习册里任务表单用同一套 v-model 修饰符，提交前只做业务校验，不再处理空格与数字类型。',
    concepts: [
      {
        title: 'v-model 是管道，修饰符在管道口工作',
        body: 'v-model 在原生控件上等于绑定 value 再监听 input。.trim 在写回前去掉首尾空格，.number 尽量转成数字，.lazy 把同步时机从 input 改到 change，三者都发生在写回 state 之前。'
      }
    ],
    code: {
      label: 'FocusForm.vue · 输入、选择与修饰符',
      lang: 'vue',
      source: `<script setup>
import { reactive, ref } from 'vue'

const form = reactive({
  title: '',
  minutes: 30,
  tags: '',
  status: 'todo',
  remind: true
})

const saved = ref('')

function submit() {
  // .number 已把输入转成数字；这里再兜一层，避免空值变成 NaN
  const minutes = Number(form.minutes) || 30
  saved.value = form.title + ' / ' + minutes + ' 分钟 / ' + form.status
}
</script>

<template>
  <form class="focus-form" @submit.prevent="submit">
    <!-- .trim 在写回时去掉首尾空格，校验函数不必再 trim 一次 -->
    <input v-model.trim="form.title" placeholder="任务标题" />

    <!-- .number 只在可解析时转数字，空串仍然是空串 -->
    <input v-model.number="form.minutes" type="number" min="5" max="120" />

    <!-- .lazy 改成 change 时同步，适合长文本，减少中间态渲染 -->
    <textarea v-model.lazy="form.tags" rows="2" placeholder="标签，用逗号分隔" />

    <select v-model="form.status">
      <option value="todo">待开始</option>
      <option value="doing">进行中</option>
      <option value="done">已完成</option>
    </select>

    <label><input v-model="form.remind" type="checkbox" /> 开启提醒</label>

    <button type="submit">保存</button>
    <p>{{ saved || '还没有保存' }}</p>
  </form>
</template>`
    },
    demo: 'TemplateLab',
    practice: {
      title: '练习：给 表单 的三个字段补修饰符',
      brief: '让表单在写回 state 时就把空格与数字类型处理好。',
      steps: [
        '打开 src/components/demos/TemplateLab.vue，把标题输入改成 v-model.trim，并删掉 handleSubmit 里的 .trim()，确认行为不变。',
        '给专注分钟输入加 .number，提交后在控制台打印 payload，确认 focusMinutes 是数字。',
        '给标签输入加 .lazy，输入过程中观察 Vue Devtools 里的 form.tags 何时变化。'
      ],
      checks: [
        '标题首尾空格不会进入 payload，删除 .trim() 后行为仍一致。',
        'payload 里的 focusMinutes 类型为 number，清空输入时被兜底为 30。',
        '输入标签时 form.tags 不实时变化，失焦后才一次性更新。'
      ],
      answer:
        '修饰符是编译期的写回策略：.trim 走 trim()，.number 走 parseFloat 并保留不可解析的原值，.lazy 把 input 事件换成 change。校验函数只处理业务规则，不再重复清洗。'
    },
    pitfalls: [
      '.number 遇到空输入会保留空串，直接参与运算会得到 0 或 NaN，提交前仍要兜底。',
      '给没有 setter 的 computed 绑 v-model，运行时会警告写入失败，输入框看起来“打不进去”。'
    ],
    interviews: [
      {
        q: 'v-model 在原生 input 上做了什么？',
        a: '展开为 :value 与 @input（复选框用 checked 与 change），读取事件目标的值写回绑定源；修饰符在编译期决定写回前做 trim、转数字或换事件。'
      },
      {
        q: '什么时候该用 .lazy？',
        a: '长文本或需要防抖的输入，减少每次按键都触发依赖更新与校验；代价是失焦前 state 不是最新值，提交时要先取控件当前值。'
      }
    ]
  },
  {
    slug: 'style',
    chapter: '07',
    phase: '基础篇',
    day: 1,
    title: 'Class 与 Style 绑定：把状态映射成样式',
    point: 'class 与 style 都由 state 推导：对象语法表达开关，数组语法表达组合，不命令式改 DOM。',
    subtitle: '对象语法 · 数组语法 · CSS 变量',
    duration: 25,
    level: '基础',
    summary:
      '样式绑定是响应式的最后一公里。把“什么状态对应什么类名”写进模板，样式表只负责外观，组件就不需要 querySelector 和 classList。',
    tags: ['class 绑定', 'style 绑定', 'CSS 变量'],
    goals: [
      '能用对象与数组语法组合 class，并解释键名与值分别代表什么',
      '能用 :style 传动态数值或 CSS 变量，把固定样式留在样式表里'
    ],
    project: '最后的练习册里状态胶囊、逾期标记与列表列配色，全部由任务状态推导 class，不手写 DOM 操作。',
    concepts: [
      {
        title: 'class 绑定是“状态到类名”的映射表',
        body: 'class 绑定接受字符串、对象、数组，对象语法里键名是类名、值是开关；style 绑定接受对象或数组，适合动态数值。两者都由 state 推导，模板里不需要拿 DOM 手动改类名。'
      }
    ],
    code: {
      label: 'StatusPill.vue · 状态映射成样式',
      lang: 'vue',
      source: `<script setup>
import { computed, ref } from 'vue'

const status = ref('doing')
const overdue = ref(true)

const META = {
  todo: { label: '待开始', tone: 'slate' },
  doing: { label: '进行中', tone: 'amber' },
  done: { label: '已完成', tone: 'green' }
}

const meta = computed(() => META[status.value] || META.todo)

// 单个布尔开关用对象语法；多个来源用数组拼接
const pillClass = computed(() => [
  'status-pill',
  'tone-' + meta.value.tone,
  { 'is-overdue': overdue.value, 'is-done': status.value === 'done' }
])

// style 只放动态数值，固定外观留给样式表
const pillStyle = computed(() => ({ '--pill-opacity': overdue.value ? 0.9 : 1 }))
</script>

<template>
  <span :class="pillClass" :style="pillStyle">{{ meta.label }}</span>
</template>`
    },
    demo: null,
    practice: {
      title: '练习：把 任务卡 的状态类改成对象语法',
      brief: '不新增样式文件，只用现有类名重写绑定，让状态与类名的对应关系一眼可见。',
      steps: [
        '打开 src/components/demos/TemplateLab.vue，把 :class="\'task-\' + task.status" 改写成对象语法，键名保持 task-todo 这类真实类名。',
        '把 overdue 计算属性接进同一个对象，确认逾期卡片的类名多出一项。',
        '用 :style 绑定一个 CSS 变量控制进度条宽度，宽度值来自 focusMinutes。'
      ],
      checks: [
        '切换任务状态后，卡片根节点的 class 同步变化，且没有出现 task-undefined。',
        '逾期任务多出 overdue 类，样式与未逾期卡片可区分。',
        '进度条宽度随 focusMinutes 变化，样式表里没有写死宽度。'
      ],
      answer:
        '对象语法的键是类名，值是真假；数组语法用来拼接固定类名与动态对象。:style 适合传动态数值或 CSS 变量，固定颜色、阴影仍应回到样式表统一维护。'
    },
    pitfalls: [
      '把整段内联样式塞进 :style，主题无法统一，改一次要满项目搜索。',
      'class 名用字符串拼接又不加前缀，容易与第三方样式冲突，也无法静态检查。'
    ],
    interviews: [
      {
        q: ':class 可以接收哪些形式？',
        a: '字符串、对象、数组，以及它们的组合。对象适合布尔开关，数组适合多个来源拼接；Vue 会把结果规范化成 class 字符串。'
      },
      {
        q: '为什么推荐用 CSS 变量做动态样式？',
        a: '变量只改变量值，样式规则仍留在样式表里，可被主题覆盖和复用；直接拼 style 字符串会把布局知识散落到组件里。'
      }
    ]
  },
  {
    slug: 'computed',
    chapter: '08',
    phase: '基础篇',
    day: 1,
    title: '计算属性：缓存、依赖与只读派生',
    point: 'computed 只在依赖变化时重算，缓存让它适合派生展示值，写操作必须留在 action 或函数里。',
    subtitle: 'computed · 缓存 · 依赖 · 只读',
    duration: 30,
    level: '基础',
    summary:
      'computed 的价值不是“少写一个函数”，而是把派生关系写清楚并缓存结果。依赖是谁、什么时候失效、能不能写，这三个问题答对了，派生值就不会失控。',
    tags: ['computed', '缓存', '依赖'],
    goals: [
      '能解释 computed 的缓存与失效时机，并说明它和普通函数的性能差异',
      '能把复杂派生收进 computed，同时保证它不产生副作用'
    ],
    project: '最后的练习册里完成率、筛选结果和逾期数量都是 computed，任务变更时自动重算，组件不重复过滤数组。',
    concepts: [
      {
        title: '缓存来自依赖，失效也来自依赖',
        body: 'computed 首次读取时求值并收集依赖，同时缓存结果并标记干净；依赖变化时只置为脏，下次读取才重算。因此它只适合纯派生展示值，写操作和异步请求都不该放进去，也不要拿它做校验护栏。'
      }
    ],
    code: {
      label: 'TaskSummary.vue · 派生与缓存',
      lang: 'vue',
      source: `<script setup>
import { computed, ref } from 'vue'

const tasks = ref([
  { id: 't-1', title: '整理笔记', done: true },
  { id: 't-2', title: '跑一次构建', done: false },
  { id: 't-3', title: '写验收标准', done: false }
])

// 依赖 tasks：列表不变时，读取多少次都不会重算
const total = computed(() => tasks.value.length)
const doneCount = computed(() => tasks.value.filter((task) => task.done).length)
const percent = computed(() => (total.value ? Math.round((doneCount.value / total.value) * 100) : 0))

// 写操作放在函数里，computed 只负责读
function toggle(id) {
  const task = tasks.value.find((item) => item.id === id)
  if (task) task.done = !task.done
}
</script>

<template>
  <section class="task-summary">
    <p>{{ doneCount }} / {{ total }} 已完成（{{ percent }}%）</p>
    <button type="button" @click="toggle('t-2')">切换第二项</button>
    <div class="bar"><span :style="{ width: percent + '%' }"></span></div>
  </section>
</template>`
    },
    demo: 'ReactivityLab',
    practice: {
      title: '练习：用日志看清 computed 的缓存',
      brief: '在 ReactivityLab 里对比 computed 与普通函数的求值次数。',
      steps: [
        '在 src/components/demos/ReactivityLab.vue 里新增一个 computed，内部 console.log 后返回 count 的平方。',
        '在模板里连续读取它三次，改一次与 count 无关的状态（例如 profile.city），观察日志次数。',
        '把同一个表达式改成普通函数并在模板调用三次，再改一次无关状态，对比日志。'
      ],
      checks: [
        'computed 版本在无关状态变化时不打印日志，说明缓存生效。',
        '普通函数版本每次渲染都会打印三次日志。',
        '改动 count 后 computed 只重算一次，再次读取不再打印。'
      ],
      answer:
        'computed 缓存的是“依赖未变时的结果”，读取不触发重算；普通函数每次调用都执行。含副作用的逻辑不能放进 computed，否则缓存与副作用会互相污染。'
    },
    pitfalls: [
      '在 computed 里发请求或改 state，依赖与副作用混在一起，很难判断是谁触发的。',
      '把带参数的函数写成 computed 再用参数调用：参数不在依赖里，结果不会跟着参数变。'
    ],
    interviews: [
      {
        q: 'computed 的缓存是怎么实现的？',
        a: '首次求值时收集依赖并缓存结果，同时标记干净；依赖变更时只把标记置脏，下一次读取才重新求值。多次读取之间不会重复执行。'
      },
      {
        q: 'computed 和 watch 怎么分工？',
        a: 'computed 产出值，必须有返回值且无副作用；watch 观察变化后做事，适合请求、日志、操作 DOM。需要“派生 + 副作用”时应拆成两段。'
      }
    ]
  },
  {
    slug: 'watch',
    chapter: '09',
    phase: '基础篇',
    day: 1,
    title: 'watch 与 watchEffect：副作用与清理',
    point: 'watch 显式声明来源并拿到新旧值，watchEffect 自动收集依赖；异步副作用要在 cleanup 里取消上一次。',
    subtitle: 'watch · watchEffect · onCleanup · immediate',
    duration: 35,
    level: '进阶',
    summary:
      '副作用是响应式系统里唯一会“对外做事”的部分，因此最需要边界。写清监听来源、拿到新旧值、在依赖变化或卸载时清理，才能避免竞态与资源泄漏。',
    tags: ['watch', 'watchEffect', 'cleanup'],
    goals: [
      '能用 watch 监听单一来源与 getter，并正确使用 immediate 与 deep',
      '能在异步副作用里用 onCleanup 取消上一次请求或定时器'
    ],
    project: '最后的练习册里搜索框与详情页用 watch 响应输入和路由参数，请求返回前会先取消上一次未完成的任务。',
    concepts: [
      {
        title: '副作用必须有明确的来源与出口',
        body: 'watch 显式写出监听来源，回调能拿到新值、旧值和 onCleanup；watchEffect 自动收集同步执行期间读到的依赖。异步副作用要在 cleanup 里取消上一次，否则旧结果会覆盖新结果。'
      }
    ],
    code: {
      label: 'SearchPanel.vue · watch 与 cleanup',
      lang: 'vue',
      source: `<script setup>
import { ref, watch } from 'vue'

const keyword = ref('')
const result = ref('请输入关键词')
const loading = ref(false)

// watch 明确来源；onCleanup 用来取消上一次还没回来的请求
watch(
  keyword,
  async (next, prev, onCleanup) => {
    if (!next.trim()) {
      result.value = '请输入关键词'
      return
    }

    let canceled = false
    onCleanup(() => {
      canceled = true          // 依赖再次变化或组件卸载时触发
    })

    loading.value = true
    await new Promise((resolve) => setTimeout(resolve, 300))

    if (canceled) return       // 旧请求回来后不再写状态
    result.value = '搜索：' + next + '（上一次：' + (prev || '空') + '）'
    loading.value = false
  },
  { immediate: true }
)
</script>

<template>
  <section class="search-panel">
    <input v-model.trim="keyword" placeholder="输入关键词" />
    <p>{{ loading ? '加载中…' : result }}</p>
  </section>
</template>`
    },
    demo: 'ReactivityLab',
    practice: {
      title: '练习：给 表单 的 watch 加清理日志',
      brief: '表单 已经用 watch 同步 props.task，这次观察它何时触发、何时清理。',
      steps: [
        '打开 src/components/demos/TemplateLab.vue，给现有的 watch 回调加第三个参数 onCleanup，并在其中打印“清理上一次”。',
        '在列表页连续点击两个不同任务进入编辑，观察控制台里清理与 hydrate 的先后顺序。',
        '把 immediate: true 临时去掉，重新打开编辑弹窗，确认表单不再自动回填。'
      ],
      checks: [
        '切换编辑对象时，先打印“清理上一次”，再打印新的 hydrate 日志。',
        '去掉 immediate 后首次打开弹窗表单为空，能解释原因。',
        '能说出 watch 与 watchEffect 在这个场景里各自的取舍。'
      ],
      answer:
        'watch(() => props.task, hydrate, { immediate: true }) 只监听引用变化，props.task 被替换时才触发；onCleanup 在依赖再次变化或组件卸载时执行，适合注销监听、取消请求。'
    },
    pitfalls: [
      'watch 一个对象却只改嵌套属性，又没开 deep，回调根本不触发。',
      '在 watch 里注册定时器或请求却不清理，输入变快时会堆积多份旧任务。'
    ],
    interviews: [
      {
        q: 'watch 和 watchEffect 的区别？',
        a: 'watch 显式声明来源，能拿新旧值、可配置 immediate 与 deep，适合有上下文的副作用；watchEffect 自动收集同步执行期间读到的依赖，适合初始化即执行的整体逻辑。'
      },
      {
        q: 'onCleanup 什么时候执行？',
        a: '在监听依赖再次变化前、以及组件卸载时执行。它用来取消上一次请求、清除定时器，避免旧结果覆盖新结果。'
      }
    ]
  },
  {
    slug: 'components',
    chapter: '10',
    phase: '组件与复用',
    day: 2,
    title: '组件与 props：defineProps 与单向数据流',
    point: 'props 是只读输入，子组件要改变数据只能 emit，由拥有数据的一方决定怎么写。',
    subtitle: 'defineProps · 单向数据流 · 默认值',
    duration: 35,
    level: '基础',
    summary:
      '组件边界的第一条规则是：谁拥有数据，谁负责修改。props 只负责传进来，子组件用 computed 派生展示、用本地 ref 保存草稿，数据流才会是单向的。',
    tags: ['defineProps', '单向数据流', '默认值'],
    goals: [
      '能用 defineProps 声明类型、必填与默认值，并处理可选 prop',
      '能识别子组件里越界修改 prop 的写法，并改成 emit 或本地副本'
    ],
    project: '最后的练习册里任务卡只接收 task 与 dense 两个 prop，状态切换通过事件交回列表页统一处理。',
    concepts: [
      {
        title: 'props 是输入，不是共享变量',
        body: 'props 是父级传来的只读输入，Vue 只在开发环境警告越界写入。子组件需要的本地状态自己用 ref 复制，需要改变数据就 emit 事件，由拥有数据的一方决定怎么写。'
      }
    ],
    code: {
      label: 'TaskBadgeCard.vue · props 与派生',
      lang: 'vue',
      source: `<script setup>
import { computed } from 'vue'

// 声明类型、必填与默认值：调用方漏传时组件仍能渲染
const props = defineProps({
  task: { type: Object, required: true },
  dense: { type: Boolean, default: false },
  limit: { type: Number, default: 2 }
})

const emit = defineEmits(['open', 'toggle'])

// 展示用的裁切结果用 computed，不要反过来改 props.task
const visibleTags = computed(() => props.task.tags.slice(0, props.limit))
const restCount = computed(() => Math.max(0, props.task.tags.length - props.limit))

function requestToggle() {
  // 只上报“想让状态变成什么”，真正写入由父级完成
  emit('toggle', {
    id: props.task.id,
    next: props.task.status === 'done' ? 'todo' : 'done'
  })
}
</script>

<template>
  <article class="task-card" :class="{ 'is-dense': dense }">
    <h3 @click="emit('open', task.id)">{{ task.title }}</h3>
    <span v-for="tag in visibleTags" :key="tag" class="tag">{{ tag }}</span>
    <span v-if="restCount">+{{ restCount }}</span>
    <button type="button" @click="requestToggle">切换状态</button>
  </article>
</template>`
    },
    demo: 'ComponentLab',
    practice: {
      title: '练习：给 ProductCard 增加库存上限',
      brief: '库存属于商品数据，由父级传入；子组件只能约束自己的数量草稿。',
      steps: [
        '在 src/components/ProductCard.vue 里新增可选 prop stock，默认 9，并在 defineProps 中声明类型。',
        '改写 changeQty，用 Math.min(qty + delta, props.stock) 与 1 一起夹紧边界。',
        '在 src/components/demos/ComponentLab.vue 的商品数据里补 stock: 3，确认加到 3 后按钮不再增加。'
      ],
      checks: [
        '商品库存为 3 时，数量最多到 3，继续点击不再变化。',
        '子组件里没有任何对 props.product 或 props.stock 的赋值。',
        '不传 stock 的调用方仍能正常渲染，说明默认值生效。'
      ],
      answer:
        '库存属于商品数据，应该由父级传入；子组件的 qty 是本地草稿，用 Math.min/Math.max 夹紧即可。直接改 props.product.stock 会破坏单向数据流，Vue 只在开发环境警告。'
    },
    pitfalls: [
      '子组件直接写 props.task.status，开发环境只警告，生产环境会静默改掉父级数据。',
      '把对象 prop 当本地数据随意 push，父组件状态被隐式修改，问题很难定位。'
    ],
    interviews: [
      {
        q: '为什么 props 是只读的？',
        a: '数据源在父级，多个子组件可能同时引用同一份数据。允许子级直接写会导致修改来源不可追踪；emit 让父级统一决策，数据流保持单向。'
      },
      {
        q: '如何安全地基于 prop 做本地编辑？',
        a: '用 ref 或 reactive 复制一份草稿，watch prop 变化时再同步；提交时 emit 结果，由父级决定是否采纳。'
      }
    ]
  },
  {
    slug: 'events',
    chapter: '11',
    phase: '组件与复用',
    day: 2,
    title: 'emits 与 v-model：defineEmits、defineModel',
    point: 'defineEmits 把事件名与载荷写成契约，defineModel 把值 prop 与 update 事件收成一个可写 ref。',
    subtitle: 'defineEmits · v-model · defineModel',
    duration: 35,
    level: '进阶',
    summary:
      '事件是子组件向外的唯一出口。先用 defineEmits 说清事件名与载荷，再用 defineModel 把最常见的“值 + 更新”收敛成一行，组件接口就稳定了。',
    tags: ['defineEmits', 'defineModel', 'v-model'],
    goals: [
      '能用 defineEmits 声明事件并约束载荷，避免父级拼错事件名',
      '能用 defineModel 实现默认与具名 v-model，并知道它编译后是什么'
    ],
    project: '最后的练习册里数量输入与弹窗开关都用 defineModel，父级只写 v-model，不再手写 update 事件。',
    concepts: [
      {
        title: '事件是契约，v-model 是约定的语法糖',
        body: 'defineEmits 声明事件名与载荷形状，父级监听才有稳定契约；defineModel 把 modelValue prop 与 update:modelValue 事件收成一个可写 ref，赋值即上报，不需要手写 emit。'
      }
    ],
    code: {
      label: 'QuantityField.vue · emits 与 defineModel',
      lang: 'vue',
      source: `<script setup>
import { computed } from 'vue'

// 父级写 v-model:qty 时，defineModel 同时提供读与写
const qty = defineModel('qty', { type: Number, default: 1 })

// 不写参数名时对应默认的 modelValue
const note = defineModel({ type: String, default: '' })

const emit = defineEmits(['reach-limit'])

const canAdd = computed(() => qty.value < 9)

function increase() {
  if (!canAdd.value) {
    // 业务事件单独声明，父级可以选择提示或忽略
    emit('reach-limit', qty.value)
    return
  }
  qty.value += 1          // 直接赋值即触发 update:qty
}
</script>

<template>
  <div class="quantity-field">
    <button type="button" @click="increase">＋</button>
    <strong>{{ qty }}</strong>
    <input v-model="note" placeholder="备注" />
  </div>
</template>`
    },
    demo: 'ComponentLab',
    practice: {
      title: '练习：用 defineModel 重做数量输入',
      brief: '把 表单 里的数字输入换成一个受控子组件，父级只写 v-model。',
      steps: [
        '新建 src/components/PracticeQuantity.vue，用 const qty = defineModel("qty", { type: Number, default: 1 }) 实现加减按钮。',
        '在 src/components/demos/TemplateLab.vue 里引入它，写成 v-model:qty="form.focusMinutes"，删掉原来的数字输入。',
        '如果项目 Vue 版本低于 3.4，改回 props 加 defineEmits(["update:qty"]) 实现同样的契约，比较两种写法。'
      ],
      checks: [
        '父级只写 v-model:qty，加减操作能同步到 form.focusMinutes。',
        '超出上限时 emit reach-limit，父级可以展示提示。',
        '子组件里没有直接修改 props，控制台没有写入警告。'
      ],
      answer:
        'defineModel 编译后就是 modelValue prop 加 update:modelValue 事件；命名参数 qty 对应 update:qty。赋值 qty.value = x 等价于 emit("update:qty", x)，父级再更新绑定源。'
    },
    pitfalls: [
      '只 emit 不声明事件，父组件把事件名拼错时没有任何提示，问题极难排查。',
      '把 v-model 绑到普通 prop 上又直接修改它，运行时会报写入警告，值也不会同步回父级。'
    ],
    interviews: [
      {
        q: 'defineModel 编译后是什么？',
        a: '编译成 modelValue prop 与 update:modelValue 事件的组合，返回的 ref 读 prop、写 emit；支持具名 model，也支持 modifiers 与本地未同步状态。'
      },
      {
        q: '为什么事件要显式声明？',
        a: '声明后 Vue 会把同名监听从 attrs 中移除，避免重复绑定到根元素，同时在开发环境给出载荷校验与拼写提示，接口更稳定。'
      }
    ]
  },
  {
    slug: 'slots',
    chapter: '12',
    phase: '组件与复用',
    day: 2,
    title: '插槽、动态组件与 KeepAlive：结构复用',
    point: '插槽把结构决定权交回父级，动态组件按状态切换，KeepAlive 让切走的实例保留状态。',
    subtitle: '具名插槽 · 作用域插槽 · 动态组件 · KeepAlive · Teleport',
    duration: 40,
    level: '进阶',
    summary:
      '复用的不只是逻辑，还有结构。插槽让父级决定内容，动态组件让挂载点复用，KeepAlive 让切换不丢状态；Teleport 则解决结构被父级容器裁剪的问题。',
    tags: ['插槽', 'KeepAlive', '动态组件'],
    goals: [
      '能用默认、具名与作用域插槽组织可替换结构',
      '能用 component :is 与 KeepAlive 切换视图，并说明 include 匹配的是什么'
    ],
    project: '最后的练习册里弹窗外壳用插槽拼装标题与按钮，卡片与表单在同一个挂载点切换并靠 KeepAlive 保留草稿。',
    concepts: [
      {
        title: '结构复用：谁决定内容，谁决定位置',
        body: '插槽把结构决定权交回父级，子级只提供位置与作用域数据；动态组件按状态切换渲染目标，KeepAlive 缓存被切走的实例，让本地状态在来回切换中存活，Teleport 再把浮层送到 body 避开裁剪。'
      }
    ],
    code: {
      label: 'PanelStage.vue · 插槽与动态组件',
      lang: 'vue',
      source: `<script setup>
import { computed, ref } from 'vue'
import ProductCard from './ProductCard.vue'
import LifecycleChild from './LifecycleChild.vue'

const product = ref({
  id: 'p-1',
  name: 'Vue 练习册',
  desc: '一个不依赖后端的最小练习项目',
  price: 59,
  mark: 'VUE',
  color: 'linear-gradient(135deg, #d8f87f, #90cf9a)',
  specs: ['电子版', '纸质版']
})

const current = ref('card')
const active = computed(() => (current.value === 'card' ? ProductCard : LifecycleChild))
const activeProps = computed(() => (current.value === 'card' ? { product: product.value } : {}))

// 作用域插槽的数据源：子级通过 slot props 回传给父级
const summary = ref('3 项待办')
</script>

<template>
  <section class="panel-stage">
    <header>
      <button type="button" @click="current = current === 'card' ? 'child' : 'card'">切换</button>
      <!-- 具名插槽：父级决定标题长什么样，子级只留位置与数据 -->
      <slot name="head" :summary="summary">
        <h3>{{ summary }}</h3>
      </slot>
    </header>

    <!-- 动态组件 + 作用域插槽：specs 从子级回传给父级 -->
    <KeepAlive include="LifecycleChild">
      <component :is="active" v-bind="activeProps">
        <template #default="{ specs }">
          <ul v-if="specs" class="spec-list">
            <li v-for="spec in specs" :key="spec">{{ spec }}</li>
          </ul>
        </template>
      </component>
    </KeepAlive>

    <!-- Teleport 把浮层送到 body，避开父级 overflow 与层叠上下文 -->
    <Teleport to="body">
      <div v-if="current === 'child'" class="panel-overlay">子组件已挂载</div>
    </Teleport>
  </section>
</template>`
    },
    demo: 'ComponentLab',
    practice: {
      title: '练习：给商品卡补默认插槽与 Teleport 浮层',
      brief: '用默认插槽补兜底内容，把作用域数据交给父级，再用 Teleport 换个渲染位置。',
      steps: [
        '打开 src/components/ProductCard.vue，在 footer 插槽旁补一个默认插槽 <slot :qty="qty" :subtotal="subtotal">默认内容：可在父级补充规格说明</slot>。',
        '在 src/components/demos/ComponentLab.vue 里给商品卡传入默认插槽内容，显示 qty 与 subtotal，核对作用域插槽回传的值。',
        '把该插槽内容用 <Teleport to="body"> 包一层浮层，确认节点挂到 body 下，且仍能读到卡片传出的 qty。'
      ],
      checks: [
        '父级不传默认插槽时显示兜底文案，控制台没有插槽相关警告。',
        '传入插槽内容后兜底文案消失，显示的 qty 与 subtotal 和卡片内一致。',
        'Teleport 后的浮层在 Elements 中位于 body 下，父级 overflow: hidden 不再裁剪它。'
      ],
      answer:
        '插槽只传结构与数据，不传状态；作用域插槽通过 slot props 把子级数据交给父级。KeepAlive 缓存组件实例，include 匹配组件名；Teleport 只改变渲染位置，事件与响应式上下文不变。'
    },
    pitfalls: [
      'KeepAlive 的 include 写的是组件名，文件改名或组件匿名后缓存直接失效。',
      '用 Suspense 包同步组件：fallback 永远不会出现，异步逻辑必须真的返回 Promise。'
    ],
    interviews: [
      {
        q: '默认插槽、具名插槽、作用域插槽有什么区别？',
        a: '默认插槽只有一个位置；具名插槽用 name 区分多个位置；作用域插槽把子级数据作为 slot props 回传，让父级在渲染内容时使用。'
      },
      {
        q: 'KeepAlive 和 Suspense 各自解决什么？',
        a: 'KeepAlive 缓存组件实例，切换时不销毁，保留本地状态；Suspense 处理异步子树的加载态，等待异步依赖完成再显示内容，二者职责不同。'
      }
    ]
  },
  {
    slug: 'lifecycle',
    chapter: '13',
    phase: '组件与复用',
    day: 2,
    title: '生命周期与模板引用：挂载、卸载与 nextTick',
    point: 'setup 时还没有 DOM，挂载后再取节点，改状态后用 nextTick 等刷新，卸载前清理资源。',
    subtitle: 'onMounted · onUnmounted · 模板引用 · nextTick',
    duration: 35,
    level: '进阶',
    summary:
      '生命周期钩子的顺序决定了“什么时候能拿到什么”。把 DOM 访问放在挂载之后，把资源清理放在卸载之前，再用 nextTick 对齐一次渲染刷新。',
    tags: ['onMounted', 'nextTick', '模板引用'],
    goals: [
      '能说清 setup、onMounted、onUnmounted 的执行顺序与可取到的资源',
      '能用模板引用与 nextTick 操作 DOM，并在卸载时清理定时器与监听'
    ],
    project: '最后的练习册里新建任务弹窗在挂载后聚焦输入框，关闭时移除键盘监听，避免遗留副作用。',
    concepts: [
      {
        title: 'DOM 不是随时都在的',
        body: 'setup 同步执行时模板还没渲染，模板 ref 是 null；onMounted 之后节点才可用，修改状态后 DOM 在微任务里批量刷新，nextTick 正好等在这一次刷新之后。'
      }
    ],
    code: {
      label: 'FocusPanel.vue · 挂载、刷新与清理',
      lang: 'vue',
      source: `<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'

const input = ref(null)
const status = ref('尚未挂载')
let timer = null

// setup 同步执行时模板还没渲染，input.value 此时是 null
onMounted(() => {
  status.value = '已挂载：' + input.value.tagName
  timer = setInterval(() => {
    status.value = '心跳 ' + new Date().toLocaleTimeString('zh-CN', { hour12: false })
  }, 3000)
})

// 卸载必须清定时器，否则组件没了回调还在写状态
onUnmounted(() => {
  clearInterval(timer)
})

async function focusLater() {
  status.value = '准备聚焦'
  await nextTick()          // 等这次 DOM 更新落地
  input.value?.focus()
  status.value = '已聚焦'
}

defineExpose({ focusLater })
</script>

<template>
  <section class="focus-panel">
    <input ref="input" placeholder="点下面的按钮聚焦" />
    <p>{{ status }}</p>
    <button type="button" @click="focusLater">下一帧聚焦</button>
  </section>
</template>`
    },
    demo: 'LifecycleLab',
    practice: {
      title: '练习：给 LifecycleChild 加一个可清理的计时器',
      brief: '在子组件里每 500ms 更新一次时间，卸载后日志必须停止增长。',
      steps: [
        '打开 src/components/LifecycleChild.vue，在 onMounted 里 setInterval 更新一个本地 ref，并保存 timer。',
        '在 onUnmounted 里 clearInterval(timer)，再在父组件里反复卸载与重新挂载。',
        '重新挂载两次后观察日志，确认不会出现两份计时器同时写入。'
      ],
      checks: [
        '卸载后时间不再变化，日志也不再新增。',
        '重新挂载后只有一份计时器在跑，时间间隔稳定。',
        '能说出为什么定时器要存在 setup 作用域而不是 onMounted 局部变量里。'
      ],
      answer:
        'timer 必须声明在 setup 作用域，onUnmounted 才能读到并清理；若在 onMounted 里用局部变量保存，卸载时拿不到引用，计时器会持续运行。'
    },
    pitfalls: [
      '在 setup 里 await 之后才注册生命周期钩子，钩子找不到当前实例，会静默失效。',
      'v-if 控制的节点在 onMounted 就取 ref，条件为假时只能拿到 null。'
    ],
    interviews: [
      {
        q: '父组件的 onMounted 和子组件的执行顺序？',
        a: '子组件先挂载，父组件的 onMounted 在子组件挂载完成后触发，因此父级此时可以访问已挂载的子节点；异步组件与 v-if 延迟渲染的内容不保证存在。'
      },
      {
        q: 'nextTick 的原理是什么？',
        a: 'Vue 把同一个事件循环里的更新任务批量放进微任务队列，nextTick 在该队列刷新后 resolve，所以能读到最新 DOM。'
      }
    ]
  },
  {
    slug: 'reuse',
    chapter: '14',
    phase: '组件与复用',
    day: 2,
    title: '复用：composables、provide/inject、自定义指令与插件',
    point: '有状态逻辑抽成 composable，跨层依赖用 provide/inject，DOM 行为与全局能力分别交给指令和插件。',
    subtitle: 'composable · provide/inject · 指令 · 插件',
    duration: 40,
    level: '进阶',
    summary:
      '复用有四层：函数、上下文、DOM、全局。分清楚每一层该装什么，代码才不会变成到处复制，也不会为了一个开关把所有状态塞进全局。',
    tags: ['composable', 'provide/inject', '自定义指令'],
    goals: [
      '能把有状态的逻辑抽成 composable，并保持返回值的响应性',
      '能用 provide/inject 跳过中间层传依赖，用自定义指令封装 DOM 行为'
    ],
    project: '最后的练习册里弹窗开合、键盘监听抽成 composable，主题与格式化函数通过 provide 注入，聚焦行为做成 v-focus 指令。',
    concepts: [
      {
        title: '四层复用，各有边界',
        body: 'composable 是返回 ref 与函数的普通函数，逻辑与组件解耦；provide/inject 让祖先的依赖跳过中间层；自定义指令补 DOM 行为，插件把全局能力一次装好。选错层，复用就会变成隐式依赖。'
      }
    ],
    code: {
      label: 'SidePanel.vue · 四种复用方式',
      lang: 'vue',
      source: `<script setup>
import { inject, provide, ref } from 'vue'

const props = defineProps({ title: { type: String, default: '侧栏' } })

// 1. 组合式函数就是普通函数：内部用 ref，返回值可解构
function useCollapse(initial = true) {
  const open = ref(initial)
  function toggle() {
    open.value = !open.value
  }
  return { open, toggle }
}

const { open, toggle } = useCollapse(true)

// 2. provide/inject：上下文声明一次，后代不必层层透传
const tone = ref('calm')
provide('panelTone', tone)

// 3. 自定义指令：vFocus 命名约定，局部注册即可使用
const vFocus = {
  mounted(el) {
    if (typeof el.focus === 'function') el.focus()
  }
}

// 4. 插件通过 app.use 提供全局能力；组件只消费，不自己造单例
const format = inject('formatDate', (value) => String(value))
</script>

<template>
  <aside class="side-panel" :class="'tone-' + tone">
    <button type="button" @click="toggle">{{ props.title }}</button>
    <div v-show="open">
      <input v-focus placeholder="展开后自动聚焦" />
      <p>{{ format(new Date()) }}</p>
    </div>
  </aside>
</template>`
    },
    demo: null,
    practice: {
      title: '练习：把弹窗开关抽成 composable',
      brief: '让组件只负责渲染，开合状态与键盘监听放进可复用函数。',
      steps: [
        '新建 src/composables/useToggle.js，导出接收 initial 的函数，内部用 ref 与 toggle，并返回二者。',
        '在 src/components/DemoShell.vue 里改用 useToggle，删除组件内的 open ref 与 toggle 函数。',
        '在 src/main.js 里写一个插件 { install(app) { app.provide("formatDate", formatDate) } }，用 app.use 注册，组件里用 inject 读取并渲染。'
      ],
      checks: [
        'DemoShell 内不再自己声明开合 ref，外部行为与改动前一致。',
        '把 useToggle 同时用在两个组件里，两份状态互不影响。',
        '组件里通过插件注入的 formatDate 能正常输出日期，未提供时有默认值兜底。'
      ],
      answer:
        'composable 每次调用都会创建独立的 ref，状态不共享；需要共享才用 provide 或 store。inject 的第二个参数是默认值，缺少 provide 时仍能运行。'
    },
    pitfalls: [
      '在 composable 里直接解构传入的 reactive 对象，响应性在函数入口就已经丢了。',
      'provide 的 key 用随手起的字符串，多个库撞名后极难排查，建议用 Symbol 或统一常量。'
    ],
    interviews: [
      {
        q: 'composable 和 mixin 的区别？',
        a: 'composable 是普通函数，依赖显式传入、返回值显式声明，不存在命名冲突与隐式 this；mixin 依赖选项合并，来源难以追踪，Vue 3 不再推荐。'
      },
      {
        q: '什么时候用自定义指令，什么时候写组件？',
        a: '指令只操作宿主 DOM 与生命周期，不拥有模板；需要结构、插槽或内部状态时应写组件，指令适合聚焦、点击外部关闭这类纯 DOM 行为。'
      }
    ]
  },
  {
    slug: 'pinia-core',
    chapter: '15',
    phase: '状态与路由',
    day: 2,
    title: 'Pinia 核心：state、getter、action 与 storeToRefs',
    point: 'store 的 state 与 getter 必须经 storeToRefs 解构，action 保持原样，写入统一走 action 或 $patch。',
    subtitle: 'defineStore · getters · actions · storeToRefs · $patch',
    duration: 35,
    level: '进阶',
    summary:
      'Pinia 把状态、派生和写入收进一个 store，重点是边界而不是 API 更短。解构保住响应性、getter 保持纯派生、action 成为唯一写入口，store 才不会变成全局变量桶。',
    tags: ['defineStore', 'storeToRefs', '$patch'],
    goals: [
      '能区分 state、getter、action 的职责，并用 storeToRefs 解构',
      '能用 $patch 一次更新多个字段，用 action 收口异步与并发保护'
    ],
    project: '最后的练习册里任务与进度都由 store 管理，组件只调用 action，读取时统一走 storeToRefs。',
    concepts: [
      {
        title: 'store 是响应式对象，解构要区分类型',
        body: 'store 是 reactive 对象，直接解构 state 会得到快照；storeToRefs 只把 state 与 getter 转成 ref，action 仍是普通函数。写入统一走 action 或 $patch，订阅者才能看到完整变更。'
      }
    ],
    code: {
      label: 'CounterPanel.vue · storeToRefs 与 $patch',
      lang: 'vue',
      source: `<script setup>
import { storeToRefs } from 'pinia'
import { useCounterStore } from '../stores/counter'

const counter = useCounterStore()

// state 与 getter 是响应式的，但直接解构会变成普通值
const { count, step, pending, double, isEven } = storeToRefs(counter)
// action 是普通函数，直接解构不影响调用
const { increment, reset } = counter

function jumpToTen() {
  // $patch 一次改多个字段，仍然会触发订阅
  counter.$patch({ count: 10, step: 2 })
}
</script>

<template>
  <section class="counter-panel">
    <strong>{{ count }}</strong>
    <p>double = {{ double }} · {{ isEven ? '偶数' : '奇数' }}</p>
    <button type="button" @click="increment()">＋{{ step }}</button>
    <button type="button" @click="counter.incrementAsync()" :disabled="pending">
      {{ pending ? '异步中…' : '异步一次' }}
    </button>
    <button type="button" @click="jumpToTen">$patch 到 10</button>
    <button type="button" @click="reset">重置</button>
  </section>
</template>`
    },
    demo: 'PiniaCoreLab',
    practice: {
      title: '练习：给 counter store 增加一个写入口',
      brief: '把步长的校验从组件搬进 action，组件不再直接改 state。',
      steps: [
        '打开 src/stores/counter.js，在 setStep 里用 Math.min(Math.max(Number(value) || 1, 1), 10) 夹紧范围。',
        '在 PiniaCoreLab 里删掉组件侧的校验，只调用 counter.setStep，确认越界输入被收敛。',
        '给 store 增加一个 getter 返回“当前进度百分比”，并用 storeToRefs 在组件里读取。'
      ],
      checks: [
        '输入 0 或 99 后，store 里的 step 分别落在 1 与 10。',
        '组件不再直接写 counter.count 或 counter.step，全部通过 action。',
        'Pinia Devtools 里能看到每次变更对应的 action 名称。'
      ],
      answer:
        '校验属于领域规则，应放在 action 里；组件只负责收集输入。直接改 state 会绕过并发保护与日志，多个入口的规则也容易不一致。'
    },
    pitfalls: [
      'const { count } = store 直接解构，count 变成快照，模板永远停在初始值。',
      '在 getter 里改 state 或发请求，派生与副作用混在一起，调试时无法判断数据来源。'
    ],
    interviews: [
      {
        q: '为什么 Pinia 去掉了 mutation？',
        a: 'action 直接改 state 已经能通过 devtools 记录来源，mutation 只是多一层样板。去掉后异步与同步写入统一在 action 里，规则更好收口。'
      },
      {
        q: 'storeToRefs 做了什么？',
        a: '遍历 store 的 state 与 getter，为每个属性创建 ref，读取时仍然访问原 store；action 不转换，因为它本身是函数，不需要响应式包装。'
      }
    ]
  },
  {
    slug: 'pinia-modules',
    chapter: '16',
    phase: '状态与路由',
    day: 2,
    title: '多 store 与插件：模块拆分、$subscribe 与持久化',
    point: '按业务领域拆 store，插件在创建时做水合、用 $subscribe 写回，横切逻辑只实现一次。',
    subtitle: '模块拆分 · $subscribe · 插件 · 持久化',
    duration: 40,
    level: '进阶',
    summary:
      '真实项目不会只有一个 store。按领域拆开、用插件统一处理持久化、用 $subscribe 观察变更，Pinia 才能从“全局变量”变成可维护的数据层。',
    tags: ['多 store', '$subscribe', '持久化'],
    goals: [
      '能按业务领域而不是按页面拆分 store，并避免跨 store 循环依赖',
      '能用插件完成状态水合，用 $subscribe 在变更后写回存储'
    ],
    project: '最后的练习册里 playground、progress、counter 各自独立，持久化在 stores/index.js 里由插件统一完成，页面不碰 localStorage。',
    concepts: [
      {
        title: '拆分是按领域，插件是按横切',
        body: '一个 store 只负责一个领域，跨域协作由组件或上层 action 编排。插件在 store 创建时执行，适合做水合、日志这类横切逻辑；$subscribe 监听变更，用来写回持久化。'
      }
    ],
    code: {
      label: 'StoreInspector.vue · 多 store 与 $subscribe',
      lang: 'vue',
      source: `<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { usePlaygroundStore } from '../stores/playground'
import { useProgressStore } from '../stores/progress'

const playground = usePlaygroundStore()
const progress = useProgressStore()

// 两个 store 各负责一个领域，组件只做编排
const { counts, notes } = storeToRefs(playground)
const { completed } = storeToRefs(progress)
const events = ref([])
let stop = null

onMounted(() => {
  // 需要持久化时，可以把订阅放到 stores/index.js 的 Pinia 插件里
  stop = playground.$subscribe((mutation, state) => {
    events.value.unshift(mutation.type + '：' + state.notes.length + ' 条便签')
    events.value = events.value.slice(0, 5)
  }, { detached: true })
})

onUnmounted(() => {
  // 手动订阅就要手动取消，否则组件卸载后仍在累积日志
  if (stop) stop()
})

function addIdea() {
  playground.addNote({ text: '从组件里新增的灵感', mood: 'idea' })
  progress.toggle('pinia-modules')
}
</script>

<template>
  <section class="store-inspector">
    <p>便签 {{ counts.all }} 条，已完成 {{ completed.length }} 节</p>
    <p>最近一条：{{ notes[0]?.text }}</p>
    <button type="button" @click="addIdea">新增灵感并标记本节完成</button>
    <ul><li v-for="event in events" :key="event">{{ event }}</li></ul>
  </section>
</template>`
    },
    demo: 'PiniaModulesLab',
    practice: {
      title: '练习：只持久化需要长期保留的字段',
      brief: '在 stores/index.js 的插件里收窄写回范围，避免把临时状态写进 localStorage。',
      steps: [
        '打开 src/stores/index.js，给 writeSnapshot 增加一个白名单，只保留 tasks 与 completed。',
        '在 playground store 里新增一个临时 saving 字段，切换几次筛选，确认它没有出现在快照里。',
        '在浏览器里手动删除快照后刷新，确认 tasks 与 progress 从种子数据重新开始。'
      ],
      checks: [
        'localStorage 里的快照只包含白名单字段与更新时间。',
        '临时状态变化不会触发写回，刷新后回到初始值。',
        '删除快照后刷新，任务与进度回到种子数据，页面不报错。'
      ],
      answer:
        '插件里用 store.$patch 做水合，用 store.$subscribe 写回，detached: true 让订阅脱离组件作用域。白名单决定哪些状态值得跨会话保留，临时状态写进去只会制造脏数据。'
    },
    pitfalls: [
      '持久化所有 store，连临时错误信息也写进 localStorage，刷新后恢复出错状态。',
      'store 之间互相 import 并立即调用，形成循环依赖，某个 store 会拿到未初始化的实例。'
    ],
    interviews: [
      {
        q: 'Pinia 插件能做什么？',
        a: '在 store 创建时扩展能力，例如持久化水合、日志、注入服务、权限检查。它适合横切关注点，不应承担具体业务编排。'
      },
      {
        q: '多个 store 之间如何共享数据？',
        a: '在 action 中调用另一个 store，或由组件与 composable 编排。保持单向依赖，A 依赖 B 时不要让 B 再依赖 A。'
      }
    ]
  },
  {
    slug: 'router-basics',
    chapter: '17',
    phase: '状态与路由',
    day: 2,
    title: 'Router 4 基础：动态参数、嵌套、query 与懒加载',
    point: 'params 表达资源身份、query 表达筛选状态，组件复用时必须监听 route 才能响应变化。',
    subtitle: '动态参数 · 嵌套路由 · query · 懒加载',
    duration: 35,
    level: '进阶',
    summary:
      '路由是页面状态的一部分。路径参数决定看哪条资源，query 决定用什么视图看，嵌套路由决定布局层级，懒加载决定首屏拿多少代码。',
    tags: ['useRoute', 'query', '嵌套路由'],
    goals: [
      '能区分 params 与 query 的语义，并用命名路由跳转',
      '能解释组件复用后为什么必须监听 route，并用 () => import() 拆分路由代码'
    ],
    project: '最后的练习册里任务列表用 query 保存筛选，详情页用 params 定位任务，父级路由承载侧栏，所有页面按需加载。',
    concepts: [
      {
        title: '路径是身份，问号后是视图状态',
        body: 'params 属于路径，表达资源身份，缺了路由就匹配不上；query 在问号之后，表达筛选与分页这类可分享状态；嵌套路由让父布局常驻，子级只替换出口。组件被复用时实例不会重建，只能监听 route 才能响应变化。'
      }
    ],
    code: {
      label: 'TaskQueryBar.vue · query 与组件复用',
      lang: 'vue',
      source: `<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()

// 本地输入承接输入过程，提交时才写回 URL
const keyword = ref('')
const status = ref('all')

// params 是资源身份，query 是筛选状态
const slug = computed(() => String(route.params.slug || ''))
const fullPath = computed(() => route.fullPath)

watch(
  () => route.query,
  (query) => {
    // 组件被复用：地址变了实例没重建，只能靠监听同步
    keyword.value = String(query.q || '')
    status.value = ['todo', 'doing', 'done'].includes(query.status) ? query.status : 'all'
  },
  { immediate: true }
)

function apply() {
  router.replace({
    // 命名路由比手拼路径安全：路径改了只改路由表
    name: 'lesson',
    params: { slug: 'watch' },
    query: {
      ...route.query,
      q: keyword.value || undefined,
      status: status.value === 'all' ? undefined : status.value
    }
  })
}
</script>

<template>
  <form class="query-bar" @submit.prevent="apply">
    <input v-model.trim="keyword" placeholder="搜索任务" />
    <select v-model="status">
      <option value="all">全部</option>
      <option value="todo">待开始</option>
      <option value="doing">进行中</option>
      <option value="done">已完成</option>
    </select>
    <button type="submit">应用</button>
    <code>{{ slug }} · {{ fullPath }}</code>
  </form>
</template>`
    },
    demo: 'RouterBasicsLab',
    practice: {
      title: '练习：让筛选支持浏览器后退',
      brief: '在真实列表页里把 replace 换成 push，验证历史记录与恢复逻辑。',
      steps: [
        '打开 src/components/demos/RouterBasicsLab.vue，把 syncQuery 里的 router.replace 改成 router.push。',
        '依次选择两个筛选条件，再按浏览器后退，观察地址与列表是否逐步回退。',
        '在地址栏手改 ?status=hack 并回车，确认界面回到 all 而不是空列表。'
      ],
      checks: [
        '每次筛选都会新增一条历史记录，后退可以回到上一个筛选状态。',
        '非法 status 被白名单挡下，界面显示全部任务。',
        '刷新页面后筛选仍然从 URL 恢复。'
      ],
      answer:
        '写入用 push 才产生历史，replace 只修正当前地址；读回必须 watch route.query，因为组件会被复用。URL 参数属于用户输入，读入时要做白名单校验。'
    },
    pitfalls: [
      '只读一次 route.params.id，切换详情页 id 后页面不更新。',
      '把对象直接塞进 query 却不序列化，刷新后结构丢失，只剩 [object Object]。'
    ],
    interviews: [
      {
        q: 'params 和 query 有什么区别？',
        a: 'params 属于路径，表达资源身份，必填且参与路由匹配；query 是问号后的可选键值，适合筛选、分页、来源标记，刷新后仍然保留。'
      },
      {
        q: '路由组件为什么要懒加载？',
        a: '() => import() 让打包工具把路由拆成独立 chunk，首屏只下载当前页面代码；代价是切换时有短暂加载，需要配合加载态或 Suspense 处理。'
      }
    ]
  },
  {
    slug: 'guards',
    chapter: '18',
    phase: '状态与路由',
    day: 2,
    title: '路由守卫与鉴权：返回值式守卫、meta 与 redirect',
    point: '守卫用返回值表达放行、取消与重定向，meta 标记权限，redirect 必须校验为站内路径。',
    subtitle: 'beforeEach · meta · 返回值 · 安全回跳',
    duration: 40,
    level: '进阶',
    summary:
      '守卫是导航流程的检查站。用 meta 声明规则、用返回值给出结论、用 to.matched 覆盖整条链路，再把登录后的回跳地址当成不可信输入来校验。',
    tags: ['beforeEach', 'meta', 'redirect'],
    goals: [
      '能用返回值写全局守卫，并解释 true、false 与路由对象各自的含义',
      '能用 meta 与 to.matched 做鉴权，并对 redirect 做站内路径校验'
    ],
    project: '在 RouterGuardsLab 的本地状态机里，对 /lesson 路径做受保护判断，并只回跳到校验通过的站内地址。',
    concepts: [
      {
        title: '守卫是检查站，返回值就是结论',
        body: '守卫是导航流程的检查站，返回值就是结论：true 或 undefined 放行，false 取消，路由对象则重定向。meta 只描述规则，真正判断仍要读登录态，并用 to.matched 覆盖整条链路。'
      }
    ],
    code: {
      label: 'Router 守卫 · 安全回跳',
      lang: 'vue',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import Playground from '../views/Playground.vue'

// 只接受站内绝对路径，防止 ?redirect=https://evil.com 把人带出去
function isSafeRedirect(value) {
  return value.startsWith('/') && !value.startsWith('//') && !value.includes('://')
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: Playground },
    {
      path: '/practice',
      name: 'practice',
      component: Playground,
      meta: { requiresAuth: true }
    },
    { path: '/login', name: 'login', component: Playground },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

router.beforeEach((to) => {
  const loggedIn = false // 这里换成真实登录态

  if (to.matched.some((record) => record.meta.requiresAuth) && !loggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.name === 'login' && to.query.redirect && !isSafeRedirect(String(to.query.redirect))) {
    return { name: 'login', query: {} }
  }
})

export default router`
    },
    demo: 'RouterGuardsLab',
    practice: {
      title: '练习：在模拟器里加一条受保护规则',
      brief: '在 RouterGuardsLab.vue 的本地状态机上验证 protected、redirect 与安全回跳。',
      steps: [
        '打开 RouterGuardsLab.vue，读 navigate() 与 pageKind：哪些路径被当作 protected，redirected 与 target 如何变化。',
        '在模板里加一个按钮 navigate("/lesson/reuse")，确认未登录时被拦并写入 pendingRedirect。',
        '把 redirectDraft 改成 //evil.com，点模拟读取 redirect，确认 safeRedirect 为 false，最终回到 /practice。'
      ],
      checks: [
        '未登录访问 /lesson/... 时，模拟浏览器停在登录页，redirect 带着完整路径。',
        '登录成功后回到原始路径，而不是固定首页。',
        'redirect 为 //evil.com 或 http://... 时被拒绝，落到 /practice。'
      ],
      answer:
        '守卫里用 to.matched.some((record) => record.meta.requiresAuth) 判断整条链路；未登录返回 { name: "login", query: { redirect: to.fullPath } }。回跳前校验以单个 / 开头且不含协议，否则一律回默认页。'
    },
    pitfalls: [
      '只看 to.meta 不看 to.matched，父路由声明的 requiresAuth 在子路由上漏检。',
      '登录后直接 router.push(redirect)，没有校验 //evil.com 这类协议相对地址。'
    ],
    interviews: [
      {
        q: 'Vue Router 4 的守卫为什么不再需要 next？',
        a: '守卫通过返回值表达结果，路由内部只处理一次，避免 next 多次调用或漏调用；异步逻辑用 async 函数返回 Promise 即可。'
      },
      {
        q: '如何实现登录后回到原页面？',
        a: '未登录时跳登录页并带上 redirect=to.fullPath；登录成功后先校验它是站内路径，再用 replace 回跳，避免登录页留在历史里。'
      }
    ]
  }
]

export function getLesson(slug) {
  return lessons.find((lesson) => lesson.slug === slug) || null
}

export function getNeighbors(slug) {
  const index = lessons.findIndex((lesson) => lesson.slug === slug)
  return {
    prev: index > 0 ? lessons[index - 1] : null,
    next: index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null
  }
}
