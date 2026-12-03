/**
 * Pinia 单点课程。
 *
 * 顺序按“先装、再读写、再组合、最后扩展”组织。
 * 示例围绕一个计数器和一个购物车，避免再引入业务后台。
 */
export const lessons = [
  {
    slug: 'pinia-setup',
    chapter: '01',
    phase: '基础',
    day: 1,
    title: '把 Pinia 装到应用上',
    point: '从 Pinia 4 起要同时安装 pinia 与 @vue/devtools-api；createPinia() 创建根容器，app.use(pinia) 之后组件才能使用 defineStore。',
    subtitle: 'pinia + @vue/devtools-api、createPinia、app.use',
    duration: 20,
    level: '基础',
    summary: '先只做两件事：装好 Pinia 4 的两个包，再让应用拥有 Pinia。没有 app.use(pinia)，useStore() 会直接报错。',
    tags: ['Pinia 4', '@vue/devtools-api', 'createPinia', 'app.use', '安装'],
    concepts: [
      {
        title: 'Pinia 是应用级插件',
        body: 'Pinia 4 只支持 ESM，并要求同时安装 @vue/devtools-api，否则 devtools 集成缺依赖。createPinia 只创建容器，不创建具体状态。把容器交给 app.use，Vue 才会在组件里注入 store。一个应用只创建一次，测试时可以每个测试新建一个。'
      }
    ],
    reference: {
      label: 'Pinia：Getting Started',
      url: 'https://pinia.vuejs.org/getting-started.html'
    },
    code: {
      label: 'src/main.js · 安装 Pinia',
      lang: 'js',
      source: `// 依赖：npm install pinia @vue/devtools-api
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

const app = createApp(App)
const pinia = createPinia()

// 先安装 Pinia，再挂载应用
app.use(pinia)

// 根组件内部才能正常调用 useCounterStore()
app.mount('#app')`
    },
    practice: { title: '补上 .use(pinia)' },
    pitfalls: [
      '只安装了 pinia，没有安装 @vue/devtools-api，Pinia 4 的 devtools 集成会缺依赖。',
      '在组件里调用 useStore 之前没有 app.use(pinia)，会得到 “getActivePinia” 错误。',
      '每次渲染都 createPinia。根容器只应创建一次。'
    ]
  },

  {
    slug: 'state',
    chapter: '02',
    phase: '基础',
    day: 1,
    title: '读写 state 与 $patch',
    point: 'state 是 store 的数据源；直接改和 $patch 都会触发响应式更新，批量修改优先用 $patch。',
    subtitle: 'state、$patch、$reset',
    duration: 30,
    level: '基础',
    summary: '计数器很小，但能看清 state 的读写方式：初始化、单字段更新、一次改多个字段、重置。',
    tags: ['state', '$patch', '$reset'],
    concepts: [
      {
        title: 'store 是响应式对象',
        body: 'store.count 可以直接读，也可以直接改。改多个字段时，$patch 把它们合并成一次变更。Options Store 默认带 $reset，Setup Store 需要自己实现重置。'
      }
    ],
    reference: {
      label: 'Pinia：State',
      url: 'https://pinia.vuejs.org/core-concepts/state.html'
    },
    code: {
      label: 'src/stores/counter.js · 计数器 state',
      lang: 'js',
      source: `import { defineStore } from 'pinia'

export const useCounterStore = defineStore('counter', {
  state: () => ({
    count: 0,
    step: 1,
    label: '点击次数'
  }),

  actions: {
    increment() {
      // 直接改 state，视图会自动更新
      this.count += this.step
    },

    setStep(step) {
      // 一次修改多个字段，用 $patch 更清晰
      this.$patch({
        step: Number(step) || 1,
        label: '已调整步长'
      })
    },

    reset() {
      // Options Store 自带 $reset
      this.$reset()
    }
  }
})`
    },
    practice: { title: '给 state 加一个 step' },
    pitfalls: [
      '把 state 写成普通对象而不是函数。多个组件会共享同一份初始值。',
      '在 Setup Store 里直接调用 this.$reset，this 并不存在。'
    ]
  },

  {
    slug: 'getters',
    chapter: '03',
    phase: '基础',
    day: 1,
    title: '用 getter 派生数据',
    point: 'getter 是 store 的 computed；依赖不变就复用结果，不要把它写成普通函数。',
    subtitle: 'getters、其他 getter、参数化读取',
    duration: 30,
    level: '基础',
    summary: '不要把“总价”“是否为空”存进 state。能由 state 算出来的，就放到 getter。',
    tags: ['getters', 'computed', '派生状态'],
    concepts: [
      {
        title: 'getter 只读',
        body: 'getter 接收 state 作为第一个参数，可以继续访问 this 上的其他 getter。它不应该产生副作用，也不应该在内部改 state。'
      }
    ],
    reference: {
      label: 'Pinia：Getters',
      url: 'https://pinia.vuejs.org/core-concepts/getters.html'
    },
    code: {
      label: 'src/stores/cart.js · 购物车 getter',
      lang: 'js',
      source: `import { defineStore } from 'pinia'

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [
      { id: 1, name: '键盘', price: 399, qty: 1 },
      { id: 2, name: '鼠标', price: 199, qty: 2 }
    ]
  }),

  getters: {
    // 总价依赖 items；items 不变，getter 不会重算
    total: (state) => state.items.reduce((sum, item) => sum + item.price * item.qty, 0),

    // getter 可以读取其他 getter
    count: (state) => state.items.reduce((sum, item) => sum + item.qty, 0),

    isEmpty() {
      return this.items.length === 0
    }
  }
})`
    },
    practice: { title: '加一个最贵商品 getter' },
    pitfalls: [
      'getter 里修改 state。派生逻辑应保持只读。',
      '用普通函数代替 getter，导致模板每次渲染都重新计算。'
    ]
  },

  {
    slug: 'actions',
    chapter: '04',
    phase: '基础',
    day: 1,
    title: '把写操作放进 action',
    point: 'action 既可以同步改 state，也可以异步；组件只负责触发，不关心内部步骤。',
    subtitle: 'actions、async、错误处理',
    duration: 35,
    level: '基础',
    summary: '真实写入常常要请求接口。把 loading、错误和结果都收在 store 里，组件只调用一个方法。',
    tags: ['actions', 'async', 'loading'],
    concepts: [
      {
        title: 'action 是 store 的方法',
        body: 'action 里可以改 state、调用其他 action，也可以等待 Promise。调用方 await store.load() 就能知道什么时候结束。action 抛错时，调用方仍要 try/catch。'
      }
    ],
    reference: {
      label: 'Pinia：Actions',
      url: 'https://pinia.vuejs.org/core-concepts/actions.html'
    },
    code: {
      label: 'src/stores/todos.js · 异步 action',
      lang: 'js',
      source: `import { defineStore } from 'pinia'

// 用延迟模拟接口，不引入真实后端
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const useTodoStore = defineStore('todos', {
  state: () => ({
    items: [],
    loading: false,
    error: ''
  }),

  getters: {
    doneCount: (state) => state.items.filter((item) => item.done).length
  },

  actions: {
    async load() {
      this.loading = true
      this.error = ''

      try {
        await wait(400)
        this.items = [
          { id: 1, text: '读完 Pinia 文档', done: true },
          { id: 2, text: '手写一个 action', done: false }
        ]
      } catch (error) {
        this.error = error instanceof Error ? error.message : '加载失败'
      } finally {
        this.loading = false
      }
    },

    toggle(id) {
      const target = this.items.find((item) => item.id === id)
      if (target) target.done = !target.done
    }
  }
})`
    },
    practice: { title: '给 action 加 loading 与错误' },
    pitfalls: [
      '把 loading 放到组件里。多个页面同时调用时，状态会互相覆盖。',
      '忘记 finally，接口失败后 loading 永远为 true。'
    ]
  },

  {
    slug: 'store-to-refs',
    chapter: '05',
    phase: '进阶',
    day: 2,
    title: 'storeToRefs 保留响应式',
    point: '直接解构 store 会丢掉响应式；storeToRefs 只解构 state 和 getter，action 仍从 store 调用。',
    subtitle: 'storeToRefs、解构、方法',
    duration: 25,
    level: '进阶',
    summary: '模板里反复写 store.count 很啰嗦，但解构又容易踩坑。用 storeToRefs 取状态，用 store 取方法。',
    tags: ['storeToRefs', '解构', '响应式'],
    concepts: [
      {
        title: '只解构需要响应式的部分',
        body: 'storeToRefs(store) 返回一组 ref，模板自动解包，脚本里要用 .value。action 是普通函数，不需要 storeToRefs，直接解构也不会丢响应式。'
      }
    ],
    reference: {
      label: 'Pinia：使用 store',
      url: 'https://pinia.vuejs.org/core-concepts/#using-the-store'
    },
    code: {
      label: 'src/views/CounterPanel.vue · 解构 store',
      lang: 'vue',
      source: `<script setup>
import { storeToRefs } from 'pinia'
import { useCounterStore } from '../stores/counter'

const counter = useCounterStore()

// count 和 double 是 ref；模板里可直接写 count
const { count, double } = storeToRefs(counter)

// action 不需要转成 ref
const { increment, reset } = counter
</script>

<template>
  <section>
    <p>{{ count }} / 双倍：{{ double }}</p>
    <button @click="increment">加一</button>
    <button @click="reset">重置</button>
  </section>
</template>`
    },
    practice: { title: '用 storeToRefs 改写面板' },
    pitfalls: [
      '只写 const { count } = store，模板不再随 count 更新。',
      '把 action 也放进 storeToRefs，得到的是包了一层的函数 ref。'
    ]
  },

  {
    slug: 'setup-store',
    chapter: '06',
    phase: '进阶',
    day: 2,
    title: '用 setup 语法写 store',
    point: 'Setup Store 用 ref、computed、function 组合出状态；返回对象就是 store 的公开接口。',
    subtitle: 'ref、computed、setup store',
    duration: 35,
    level: '进阶',
    summary: 'Options Store 像组件选项，Setup Store 更像组件的 script setup。两种写法可以混用，但单个 store 内保持一致。',
    tags: ['Setup Store', 'ref', 'computed'],
    concepts: [
      {
        title: '返回什么就暴露什么',
        body: 'Setup Store 的函数返回一个对象，里面的 ref 会被 Pinia 转成响应式 state，computed 变成 getter，函数变成 action。不要把整个 store 直接解构。'
      }
    ],
    reference: {
      label: 'Pinia：Setup Stores',
      url: 'https://pinia.vuejs.org/core-concepts/#setup-stores'
    },
    code: {
      label: 'src/stores/note.js · setup store',
      lang: 'js',
      source: `import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useNoteStore = defineStore('note', () => {
  const notes = ref([])
  const keyword = ref('')

  // computed 自动成为 getter
  const filtered = computed(() => {
    const text = keyword.value.trim().toLowerCase()
    if (!text) return notes.value
    return notes.value.filter((note) => note.text.toLowerCase().includes(text))
  })

  // 普通函数自动成为 action
  function add(text) {
    const value = text.trim()
    if (!value) return
    notes.value.push({ id: Date.now(), text: value })
  }

  function reset() {
    notes.value = []
    keyword.value = ''
  }

  // 只返回需要给组件用的内容
  return { notes, keyword, filtered, add, reset }
})`
    },
    practice: { title: '把 Options Store 改成 Setup Store' },
    pitfalls: [
      'Setup Store 里忘记 return，组件拿不到 state。',
      '在 Setup Store 里使用 this，setup 函数没有 this。'
    ]
  },

  {
    slug: 'plugins',
    chapter: '07',
    phase: '进阶',
    day: 2,
    title: '用插件扩展每个 store',
    point: '插件在 store 创建时执行，可以注入能力、订阅变更；持久化插件就是最常见的例子。',
    subtitle: 'pinia.use、$subscribe、localStorage',
    duration: 40,
    level: '进阶',
    summary: '不要在每个 store 里重复写 localStorage。写一次插件，让指定 store 自动保存，并在启动时恢复。',
    tags: ['插件', '$subscribe', 'localStorage'],
    concepts: [
      {
        title: '插件是 store 的工厂钩子',
        body: 'pinia.use((context) => {}) 会在每个 store 创建时调用。context.store 可以读写状态，context.options 可以拿到 defineStore 的第三个参数。适合做日志、持久化、注入工具。'
      }
    ],
    reference: {
      label: 'Pinia：Plugins',
      url: 'https://pinia.vuejs.org/core-concepts/plugins.html'
    },
    code: {
      label: 'src/stores/plugins/persist.js · 持久化插件',
      lang: 'js',
      source: `// 只持久化显式开启 persist 的 store
export function persistPlugin({ store, options }) {
  if (!options.persist) return

  const key = 'pinia:' + store.$id
  const saved = localStorage.getItem(key)

  if (saved) {
    try {
      // 启动时恢复；$patch 不会触发订阅回调
      store.$patch(JSON.parse(saved))
    } catch {
      localStorage.removeItem(key)
    }
  }

  // detached：store 销毁后订阅仍然有效
  store.$subscribe(
    (_mutation, state) => {
      localStorage.setItem(key, JSON.stringify(state))
    },
    { detached: true }
  )
}`
    },
    practice: { title: '只持久化白名单字段' },
    pitfalls: [
      '插件里直接替换 store.$state，导致响应式引用被破坏。',
      '把整个 store 都持久化，连同临时 loading、error 一起写入。'
    ]
  },

  {
    slug: 'composing-stores',
    chapter: '08',
    phase: '进阶',
    day: 2,
    title: '在 store 里组合 store',
    point: '一个 store 可以调用另一个 store；把用户和购物车拆开，再用 getter/action 组合。',
    subtitle: '跨 store、getter、action 编排',
    duration: 35,
    level: '进阶',
    summary: '不要把所有状态塞进一个巨型 store。按领域拆开，在需要协作的地方显式调用另一个 store。',
    tags: ['组合 store', '跨 store', '依赖'],
    concepts: [
      {
        title: 'store 之间显式依赖',
        body: '在 action 或 getter 内调用 useUserStore()，Pinia 会返回同一个实例。getter 里组合另一个 store 时，要确保在函数内部调用，避免模块加载顺序问题。'
      }
    ],
    reference: {
      label: 'Pinia：Composing Stores',
      url: 'https://pinia.vuejs.org/cookbook/composing-stores.html'
    },
    code: {
      label: 'src/stores/checkout.js · 组合两个 store',
      lang: 'js',
      source: `import { defineStore } from 'pinia'
import { useCartStore } from './cart'
import { useUserStore } from './user'

export const useCheckoutStore = defineStore('checkout', {
  state: () => ({
    message: ''
  }),

  getters: {
    // 在 getter 内调用其他 store，确保拿到当前实例
    summary() {
      const cart = useCartStore()
      const user = useUserStore()
      return user.name + '：' + cart.count + ' 件，合计 ' + cart.total + ' 元'
    }
  },

  actions: {
    submit() {
      const cart = useCartStore()
      const user = useUserStore()

      if (!user.isLoggedIn) {
        this.message = '请先登录'
        return
      }

      if (cart.isEmpty) {
        this.message = '购物车是空的'
        return
      }

      this.message = '已提交：' + cart.count + ' 件商品'
    }
  }
})`
    },
    practice: { title: '组合用户与购物车' },
    pitfalls: [
      '在模块顶层直接调用 useCartStore()，此时 Pinia 可能还没安装。',
      '两个 store 互相调用形成循环依赖。'
    ]
  }
]

export function getLesson(slug) {
  return lessons.find((lesson) => lesson.slug === slug)
}

export function getNeighbors(slug) {
  const index = lessons.findIndex((lesson) => lesson.slug === slug)
  return {
    prev: index > 0 ? lessons[index - 1] : null,
    next: index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null
  }
}
