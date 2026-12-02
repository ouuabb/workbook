/**
 * Vue 3 练习模板。
 *
 * 每个知识点只留一个可以复制的骨架：页面结构和无关代码已经写好，
 * 学习者只补 TODO 标记的核心部分。答案放在 lesson.practice.answer。
 */
export const practices = {
  'setup-basics': {
    title: '补上 setup 的返回值',
    focus: '只写 2 处：setup 的 return，以及 data 中读取 setup 数据的那一行。',
    scaffold: {
      label: 'PracticeSetup.vue · 练习模板',
      lang: 'vue',
      source: `<template>
  <p>data 中的 b：{{ b }}</p>
  <p>setup 中的 c：{{ c }}</p>
  <button @click="readC">读取 c</button>
</template>

<script>
export default {
  data() {
    return {
      a: 1,
      // TODO 1：让 b 能读到 setup 返回的 c
      b: null
    }
  },
  methods: {
    readC() {
      // TODO 2：通过 this 读取 setup 返回的 c
    }
  },
  setup() {
    const c = 3
    // TODO 3：把 c 返回给模板和 data
  }
}
</script>`
    },
    steps: [
      '复制模板到 Playground.vue，先运行，确认页面能打开。',
      '只补 3 处 TODO：data 的 b、readC 的打印、setup 的 return。',
      '刷新页面，确认 b 和 c 都显示 3，点击按钮能打印 3。'
    ],
    checks: [
      'b 和 c 都显示 3，控制台没有 undefined。',
      '能说出 setup 为什么不能通过 this 读取 data。'
    ],
    answer: 'data 中用 `this.c` 读取 setup 已返回的值；setup 中写 `return { c }`；readC 中写 `console.log(this.c)`。'
  },
  'setup-sugar': {
    title: '给组件补一个显式名称',
    focus: '只改 1 处：补上 defineOptions，给组件命名。',
    scaffold: {
      label: 'PracticeSetupSugar.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
import { ref } from 'vue'

// TODO：用 defineOptions 给组件命名 PracticeCounter
const count = ref(0)
</script>

<template>
  <p>{{ count }}</p>
  <button @click="count++">加 1</button>
</template>`
    },
    steps: [
      '复制模板到 Playground.vue，确认计数器和按钮能工作。',
      '只补一处 TODO：用 defineOptions 声明 name。',
      '在 Vue Devtools 中确认组件名不再是文件名。'
    ],
    checks: [
      '计数器可以加 1。',
      '组件名显示为 PracticeCounter。'
    ],
    answer: '在 script setup 顶层写 `defineOptions({ name: \"PracticeCounter\" })`。'
  },
  'ref-basic': {
    title: '把普通变量改成 ref',
    focus: '只写 2 处：声明 ref，以及在事件里修改 .value。',
    scaffold: {
      label: 'PracticeRef.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
import { ref } from 'vue'

// TODO 1：把 count 改成 ref(0)
let count = 0

function increase() {
  // TODO 2：通过 .value 让 count 加 1
}
</script>

<template>
  <p>当前：{{ count }}</p>
  <button @click="increase">加 1</button>
</template>`
    },
    steps: [
      '复制模板，运行后点击按钮，观察页面是否会更新。',
      '只补 2 处 TODO，把普通变量改成 ref，并在函数里修改 .value。',
      '再次点击，确认页面数字变化。'
    ],
    checks: [
      '点击按钮后，页面数字从 0 变成 1。',
      '模板中 {{ count }} 仍然不写 .value。'
    ],
    answer: '声明写成 `const count = ref(0)`；函数里写 `count.value += 1`。'
  },
  reactive: {
    title: '用 reactive 管理一组字段',
    focus: '只写 2 处：创建 reactive 对象，以及修改嵌套属性。',
    scaffold: {
      label: 'PracticeReactive.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
import { reactive } from 'vue'

// TODO 1：用 reactive 声明 person，包含 name 和 age
const person = null

function grow() {
  // TODO 2：让 person.age 加 1
}
</script>

<template>
  <p>{{ person.name }}：{{ person.age }} 岁</p>
  <button @click="grow">长大一岁</button>
</template>`
    },
    steps: [
      '复制模板，先补 TODO 1，让页面能读到 name 和 age。',
      '补 TODO 2，点击按钮后年龄加 1。',
      '在控制台打印 person，确认它是 Proxy。'
    ],
    checks: [
      '页面显示姓名和年龄。',
      '点击按钮后年龄实时加 1，控制台打印的是 Proxy。'
    ],
    answer: '`const person = reactive({ name: \"张三\", age: 18 })`；`person.age += 1`。'
  },
  'ref-vs-reactive': {
    title: '整体替换对象',
    focus: '只写 2 处：分别用 ref 和 reactive 声明对象，再观察替换结果。',
    scaffold: {
      label: 'PracticeReplace.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
import { ref, reactive } from 'vue'

// TODO 1：用 ref 声明 refPerson
// TODO 2：用 reactive 声明 reactivePerson
const refPerson = null
const reactivePerson = null

function replaceRef() {
  // TODO 3：整体替换 refPerson.value
}

function replaceReactive() {
  // TODO 4：整体替换 reactivePerson
}
</script>

<template>
  <p>ref：{{ refPerson?.name }}</p>
  <p>reactive：{{ reactivePerson?.name }}</p>
  <button @click="replaceRef">替换 ref</button>
  <button @click="replaceReactive">替换 reactive</button>
</template>`
    },
    steps: [
      '复制模板，补两处声明，让页面先显示旧名字。',
      '补两个替换函数，点击后观察哪一个页面没有变化。',
      '用一句话解释结果，再写进答案区。'
    ],
    checks: [
      'ref 版本替换后页面更新。',
      'reactive 版本替换后页面仍显示旧值，能解释原因。'
    ],
    answer: 'ref 版本写 `refPerson.value = { name: \"新名字\" }`；reactive 版本直接替换变量会丢失代理连接，页面仍读旧代理。'
  },
  torefs: {
    title: '让解构后的字段保持响应',
    focus: '只写 2 处：用 toRefs 解构，以及通过 .value 修改。',
    scaffold: {
      label: 'PracticeToRefs.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
import { reactive, toRefs } from 'vue'

const person = reactive({ name: '张三', age: 18 })

// TODO 1：用 toRefs 解构 name 和 age
const { name, age } = person

function rename() {
  // TODO 2：通过解构后的 ref 修改 name
}
</script>

<template>
  <p>{{ person.name }} / {{ name }}</p>
  <p>{{ person.age }} / {{ age }}</p>
  <button @click="rename">改名</button>
</template>`
    },
    steps: [
      '复制模板，补 TODO 1 和 TODO 2。',
      '点击按钮，观察 person.name 与 name 是否一起变化。',
      '把 toRefs 临时去掉，再点一次，记录差异。'
    ],
    checks: [
      '解构后的 name 和原对象的 person.name 同步更新。',
      '能说出直接解构为什么会丢失响应。'
    ],
    answer: '`const { name, age } = toRefs(person)`；`name.value = \"李四\"`。'
  },
  computed: {
    title: '用 computed 计算全名',
    focus: '只写 1 处：补全 computed 的 getter。',
    scaffold: {
      label: 'PracticeComputed.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
import { ref, computed } from 'vue'

const firstName = ref('zhang')
const lastName = ref('san')

// TODO：写一个 computed，把姓和名拼成“Zhang-San”
const fullName = computed(() => {
  return ''
})
</script>

<template>
  <p>{{ fullName }}</p>
  <button @click="firstName = 'li'">改姓</button>
</template>`
    },
    steps: [
      '复制模板，只补 TODO 中的返回值。',
      '点击按钮，确认 fullName 随 firstName 变化。',
      '把 computed 改成普通函数，观察模板中的结果是否还会自动更新。'
    ],
    checks: [
      '页面首次显示 Zhang-San。',
      '改姓后全名自动变为 Li-San。'
    ],
    answer: '`return firstName.value[0].toUpperCase() + firstName.value.slice(1) + \"-\" + lastName.value[0].toUpperCase() + lastName.value.slice(1)`。'
  },
  watch: {
    title: '监听一个属性',
    focus: '只写 1 处：给 watch 补数据源和回调。',
    scaffold: {
      label: 'PracticeWatch.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
import { reactive, watch } from 'vue'

const person = reactive({ name: '张三', age: 18 })

// TODO：监听 person.name，把新值打印到控制台
watch(() => person.name, (newValue, oldValue) => {
  // 这里写打印
})

function rename() {
  person.name += '1'
}
</script>

<template>
  <p>{{ person.name }}</p>
  <button @click="rename">改名</button>
</template>`
    },
    steps: [
      '复制模板，只补回调中的 console.log。',
      '点击按钮，观察新值和旧值。',
      '把 getter 改成直接监听 person，再比较结果。'
    ],
    checks: [
      '点击按钮时，控制台同时打印新值和旧值。',
      '能说出 getter 监听与直接监听 reactive 的差别。'
    ],
    answer: '`watch(() => person.name, (newValue, oldValue) => console.log(newValue, oldValue))`。'
  },
  'watch-effect': {
    title: '自动追踪两个输入',
    focus: '只写 1 处：在 watchEffect 中读取两个值。',
    scaffold: {
      label: 'PracticeWatchEffect.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
import { ref, watchEffect } from 'vue'

const width = ref(1)
const height = ref(1)

// TODO：在 watchEffect 中读取 width 和 height，输出面积
watchEffect(() => {
  // 这里写计算和打印
})
</script>

<template>
  <p>宽：{{ width }}</p>
  <p>高：{{ height }}</p>
  <button @click="width++">加宽</button>
  <button @click="height++">加高</button>
</template>`
    },
    steps: [
      '复制模板，只补 watchEffect 回调。',
      '分别点击两个按钮，观察回调执行次数。',
      '把其中一个值改成普通变量，再观察依赖收集结果。'
    ],
    checks: [
      '第一次打开页面就打印一次面积。',
      '修改 width 或 height 都会重新打印面积。'
    ],
    answer: '`watchEffect(() => console.log(width.value * height.value))`。'
  },
  lifecycle: {
    title: '补上挂载与卸载清理',
    focus: '只写 2 处：注册 onMounted 和 onUnmounted。',
    scaffold: {
      label: 'PracticeLifecycle.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
import { onMounted, onUnmounted } from 'vue'

let timer = null

// TODO 1：在 onMounted 中创建 setInterval，每秒打印一次
onMounted(() => {
  // 这里创建定时器
})

// TODO 2：在 onUnmounted 中清除定时器
onUnmounted(() => {
  // 这里清理
})
</script>

<template>
  <p>打开控制台，观察挂载与卸载。</p>
</template>`
    },
    steps: [
      '复制模板，补两个生命周期钩子。',
      '挂载组件，确认定时器开始打印。',
      '卸载组件，确认打印停止。'
    ],
    checks: [
      '挂载后每秒打印一次。',
      '卸载后不再打印，控制台没有残留定时器。'
    ],
    answer: 'onMounted 中写 `timer = setInterval(() => console.log(Date.now()), 1000)`；onUnmounted 中写 `clearInterval(timer)`。'
  },
  'dom-ref': {
    title: '读取 DOM 与子组件实例',
    focus: '只写 2 处：声明模板 ref，并在挂载后读取。',
    scaffold: {
      label: 'PracticeDomRef.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
import { ref, onMounted } from 'vue'

// TODO 1：声明 titleRef，和模板中的 ref 同名
const titleRef = null

onMounted(() => {
  // TODO 2：打印 titleRef.value
})
</script>

<template>
  <h2 ref="titleRef">标题</h2>
</template>`
    },
    steps: [
      '复制模板，补声明和挂载后的读取。',
      '打开控制台，确认打印的是 h2 元素。',
      '把 ref 绑定到子组件，再比较拿到的实例结构。'
    ],
    checks: [
      '控制台打印 h2 的 DOM 元素。',
      '能说出为什么 setup 顶层读不到元素。'
    ],
    answer: '`const titleRef = ref(null)`；`onMounted(() => console.log(titleRef.value))`；模板中写 `ref=\"titleRef\"`。'
  },
  typescript: {
    title: '给人员数据补类型',
    focus: '只写 2 处：定义接口，给数组加类型。',
    scaffold: {
      label: 'PracticeTypes.ts · 练习模板',
      lang: 'ts',
      source: `// TODO 1：定义 Person 接口，包含 id、name、age
interface Person {
}

// TODO 2：给 people 加上 Person[]
const people = [
  { id: '1', name: '张三', age: 18 },
  { id: '2', name: '李四', age: 20 }
]

console.log(people[0].name)`
    },
    steps: [
      '把模板保存为 src/types/practice.ts，补两处 TODO。',
      '给 people 增加一个缺少 age 的对象，观察编辑器报错。',
      '删除错误对象，确认类型恢复。'
    ],
    checks: [
      'Person 接口包含 id、name、age 三个字段。',
      '缺少字段时，编辑器能立即提示。'
    ],
    answer: '接口写 `interface Person { id: string; name: string; age: number }`；数组写 `const people: Person[] = [...]`。'
  },
  props: {
    title: '给子组件补 props',
    focus: '只写 1 处：用 withDefaults 补齐 props 声明。',
    scaffold: {
      label: 'PracticeProps.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
// TODO：接收 title，默认值为“未命名”
const props = null
</script>

<template>
  <h2>{{ props.title }}</h2>
</template>

<!-- 父组件这样使用：
<PracticeProps title="练习标题" />
-->`
    },
    steps: [
      '复制模板，只补 defineProps 和 withDefaults。',
      '在父组件传入 title，确认页面显示传入值。',
      '不传 title，确认显示默认值。'
    ],
    checks: [
      '传入 title 时显示传入文字。',
      '不传 title 时显示“未命名”。'
    ],
    answer: '`const props = withDefaults(defineProps<{ title?: string }>(), { title: \"未命名\" })`。'
  },
  hooks: {
    title: '把请求逻辑抽成 composable',
    focus: '只写 2 处：调用 useDogs，并解构需要的数据。',
    scaffold: {
      label: 'PracticeHooks.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
// TODO 1：引入 useDogs
import { ref } from 'vue'

// TODO 2：调用 useDogs，解构 dogList
const { dogList } = null
</script>

<template>
  <img v-for="dog in dogList" :key="dog" :src="dog" alt="狗" />
</template>`
    },
    steps: [
      '复制模板，补 import 和调用。',
      '把 hooks 返回的 loading 也解构出来，在模板显示加载状态。',
      '在组件卸载时取消未完成的请求，或说明为什么示例没有做。'
    ],
    checks: [
      '页面能显示狗图片。',
      '能说出 hook 返回了哪些资源。'
    ],
    answer: '`import useDogs from \"@/hooks/useDogs\"`；`const { dogList } = useDogs()`。'
  },
  'communication-props': {
    title: '用自定义事件回传数据',
    focus: '只写 2 处：声明事件，触发事件。',
    scaffold: {
      label: 'PracticeEmits.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
// TODO 1：声明 submit 事件
const emit = null

function send() {
  // TODO 2：触发 submit，传入“练习完成”
}
</script>

<template>
  <button @click="send">提交</button>
</template>`
    },
    steps: [
      '复制模板，补 defineEmits 和 emit。',
      '在父组件监听 submit，把收到的内容显示出来。',
      '把事件名改成 click，观察父组件是否还能收到自定义数据。'
    ],
    checks: [
      '点击按钮后，父组件收到“练习完成”。',
      '能区分原生 click 和自定义 submit。'
    ],
    answer: '`const emit = defineEmits([\"submit\"])`；函数中写 `emit(\"submit\", \"练习完成\")`。'
  },
  'communication-mitt': {
    title: '用 mitt 发一条跨组件消息',
    focus: '只写 2 处：订阅事件，触发事件。',
    scaffold: {
      label: 'PracticeMitt.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
import { ref, onUnmounted } from 'vue'
import emitter from '@/utils/emitter'

const message = ref('')

// TODO 1：订阅 message 事件，把参数写入 message
function onMessage(value) {
  // 这里赋值
}

// TODO 2：组件卸载时解绑 message
onUnmounted(() => {
  // 这里解绑
})
</script>

<template>
  <p>收到：{{ message }}</p>
  <button @click="emitter.emit('message', '你好')">发送</button>
</template>`
    },
    steps: [
      '复制模板，补订阅和清理。',
      '点击按钮，确认页面收到“你好”。',
      '连续挂载、卸载组件，确认旧订阅不再执行。'
    ],
    checks: [
      '点击按钮后，页面显示“你好”。',
      '卸载后，消息不再更新。'
    ],
    answer: '`emitter.on(\"message\", onMessage)`；`onUnmounted(() => emitter.off(\"message\", onMessage))`。'
  },
  'communication-model': {
    title: '手写一个 v-model 输入框',
    focus: '只写 2 处：声明 props 和 update 事件。',
    scaffold: {
      label: 'PracticeModel.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
// TODO 1：接收 modelValue
const props = null
// TODO 2：声明 update:modelValue 事件
const emit = null

function update(event) {
  emit('update:modelValue', event.target.value)
}
</script>

<template>
  <input :value="props.modelValue" @input="update" />
</template>`
    },
    steps: [
      '复制模板，补 props 和事件的声明。',
      '在父组件用 v-model 绑定 username，确认双向同步。',
      '把子组件改成直接修改 props.modelValue，观察警告。'
    ],
    checks: [
      '输入内容后，父组件的 username 同步更新。',
      '控制台没有“不要直接修改 props”的警告。'
    ],
    answer: '`const props = defineProps([\"modelValue\"])`；`const emit = defineEmits([\"update:modelValue\"])`。'
  },
  'communication-refs': {
    title: '用 provide 和 inject 传一个计数器',
    focus: '只写 2 处：父组件 provide，子组件 inject。',
    scaffold: {
      label: 'Parent.vue + Child.vue · 练习模板',
      lang: 'vue',
      source: `<!-- Parent.vue -->
<script setup>
import { ref, provide } from 'vue'
import Child from './Child.vue'

const count = ref(0)
// TODO 1：提供 count，键名用 countKey
</script>

<template>
  <p>祖先：{{ count }}</p>
  <button @click="count++">加 1</button>
  <Child />
</template>

<!-- Child.vue -->
<script setup>
import { inject } from 'vue'
// TODO 2：读取 countKey
</script>

<template>
  <p>后代：{{ count }}</p>
</template>`
    },
    steps: [
      '把两段代码分别存成 Parent.vue 和 Child.vue。',
      '只补两处 TODO：父组件 provide，子组件 inject。',
      '点击按钮，确认两个位置同步变化。'
    ],
    checks: [
      '祖先和后代显示同一个计数。',
      '点击按钮后，两个位置同时变化。'
    ],
    answer: '父组件写 `provide(\"countKey\", count)`；子组件写 `const count = inject(\"countKey\")`。'
  },
  slots: {
    title: '给卡片组件加一个作用域插槽',
    focus: '只写 1 处：子组件把 item 回传给插槽。',
    scaffold: {
      label: 'PracticeSlot.vue · 练习模板',
      lang: 'vue',
      source: `<script setup>
defineProps(['items'])
</script>

<template>
  <ul>
    <li v-for="item in items" :key="item.id">
      <!-- TODO：把 item 回传给作用域插槽，默认显示 item.name -->
      <slot>
        {{ item.name }}
      </slot>
    </li>
  </ul>
</template>`
    },
    steps: [
      '复制模板，给 slot 加上 item 属性。',
      '在父组件用 v-slot 接收 item，自己渲染名称和价格。',
      '不传 item 时，确认默认内容仍然显示。'
    ],
    checks: [
      '父组件能拿到 item 并自定义渲染。',
      '不传插槽时，显示默认名称。'
    ],
    answer: '子组件写 `<slot :item=\"item\">{{ item.name }}</slot>`；父组件写 `<template #default=\"{ item }\">{{ item.name }}</template>`。'
  },
  router: {
    title: '补一条动态路由',
    focus: '只写 1 处：给路由表补上动态参数和 props。',
    scaffold: {
      label: 'PracticeRouter.js · 练习模板',
      lang: 'js',
      source: `import { createRouter, createWebHistory } from 'vue-router'
import List from './views/List.vue'
import Detail from './views/Detail.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: List },
    // TODO：补一条 /detail/:id，并开启 props
  ]
})

export default router`
    },
    steps: [
      '复制模板到 src/router.js，补动态路由。',
      '在 Detail.vue 用 defineProps 接收 id。',
      '访问 /detail/42，确认页面显示 42。'
    ],
    checks: [
      '进入 /detail/42 后，页面显示 42。',
      '刷新页面仍能显示详情。'
    ],
    answer: '写 `{ path: \"/detail/:id\", component: Detail, props: true }`。'
  },
  pinia: {
    title: '补一个 Pinia store 的 action',
    focus: '只写 2 处：定义 action，并在组件中调用。',
    scaffold: {
      label: 'PracticePinia.js · 练习模板',
      lang: 'js',
      source: `import { defineStore } from 'pinia'

export const useCounterStore = defineStore('counter', {
  state: () => ({ count: 0 }),
  actions: {
    // TODO 1：补一个 increment 方法，让 count 加 1
  }
})

// 组件中：
// const store = useCounterStore()
// TODO 2：点击按钮时调用 increment`
    },
    steps: [
      '复制模板到 src/stores/counter.js，补 action。',
      '在组件中调用 store.increment，确认页面数字变化。',
      '把 action 改成直接修改 state，比较两种写法。'
    ],
    checks: [
      '点击按钮后 count 加 1。',
      '组件没有直接修改 store.state。'
    ],
    answer: 'action 中写 `this.count += 1`；组件中写 `store.increment()`。'
  }
}
