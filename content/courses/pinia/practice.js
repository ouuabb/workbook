// Pinia 逐节练习模板：只留 TODO，把关键的一两行补上就能验证。
// 页面会读取 title、focus、scaffold、steps、checks；可以直接复制到 starter。
export const practices = {
  'pinia-setup': {
    title: '让 useStore 不再报错',
    focus: '只补 Pinia 4 的安装依赖和 .use(pinia)。',
    scaffold: {
      label: 'src/main.js',
      lang: 'js',
      source: `// 依赖：npm install pinia @vue/devtools-api
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

const app = createApp(App)
const pinia = createPinia()

// TODO：把 pinia 安装到应用上

app.mount('#app')`
    },
    steps: [
      '确认 package.json 同时包含 pinia 和 @vue/devtools-api。',
      '补 app.use(pinia)，保存。',
      '随便建一个 store，在组件里调用 useStore。',
      '删掉 app.use(pinia)，观察报错，再恢复。'
    ],
    checks: [
      '组件里能拿到 store 实例而不是报 getActivePinia 错误。',
      '能说清 createPinia 与 app.use(pinia) 各自负责什么。'
    ],
    answer: '补 `app.use(pinia)`，且放在 app.mount 之前。'
  },

  'state': {
    title: '给计数器加步长',
    focus: '只补 state 的 step 和 $patch 的批量更新。',
    scaffold: {
      label: 'src/stores/counter.js',
      lang: 'js',
      source: `import { defineStore } from 'pinia'

export const useCounterStore = defineStore('counter', {
  state: () => ({
    count: 0
    // TODO 1：加 step，初始值 1
  }),

  actions: {
    increment() {
      // TODO 2：每次加 step，而不是固定加 1
      this.count += 1
    },

    setStep(step) {
      // TODO 3：用 $patch 同时更新 step 和 label
    }
  }
})`
    },
    steps: [
      '补 step 字段、increment 和 setStep。',
      '在组件里调用 setStep(3)，再点三次加一。',
      '点击重置，确认回到初始值。'
    ],
    checks: [
      'setStep(3) 后每次增加 3。',
      '重置后 count=0、step=1。'
    ],
    answer: 'state 加 `step: 1`；increment 写 `this.count += this.step`；setStep 用 `this.$patch({ step: Number(step) || 1, label: "已调整步长" })`。'
  },

  'getters': {
    title: '让总价从 state 自动算出来',
    focus: '只补 getter，不把 total 存进 state。',
    scaffold: {
      label: 'src/stores/cart.js',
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
    // TODO 1：total = 所有 price * qty 的和
    // TODO 2：count = 所有 qty 的和
    // TODO 3：isEmpty = items 是否为空
  }
})`
    },
    steps: [
      '补三个 getter，不新增 state。',
      '在组件里显示 total 和 count。',
      '修改一件商品的数量，确认两个值自动变化。'
    ],
    checks: [
      '模板里没有手算价格。',
      'items 变化后 getter 自动更新。'
    ],
    answer: '`total: (state) => state.items.reduce((sum, item) => sum + item.price * item.qty, 0)`；count 同理累加 qty；isEmpty 返回 `state.items.length === 0`。'
  },

  'actions': {
    title: '给异步加载加 loading 和错误处理',
    focus: '只补 action 内的状态切换和 finally。',
    scaffold: {
      label: 'src/stores/todos.js',
      lang: 'js',
      source: `import { defineStore } from 'pinia'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const useTodoStore = defineStore('todos', {
  state: () => ({
    items: [],
    loading: false,
    error: ''
  }),

  actions: {
    async load() {
      // TODO 1：进入时把 loading 设为 true、清空 error
      await wait(400)

      try {
        this.items = [{ id: 1, text: '读完文档', done: false }]
      } catch (error) {
        // TODO 2：写入 error
      } finally {
        // TODO 3：无论成功失败都结束 loading
      }
    }
  }
})`
    },
    steps: [
      '补三处 TODO，让加载状态完整。',
      '组件里禁用 loading 中的按钮。',
      '故意在 try 里 throw，确认错误文案和 loading 收尾。'
    ],
    checks: [
      '加载中按钮不可重复点击。',
      '失败后 loading 回到 false，error 有内容。'
    ],
    answer: '开始时 `this.loading = true; this.error = ""`；catch 写 `this.error = ...`；finally 写 `this.loading = false`。'
  },

  'store-to-refs': {
    title: '解构后仍然响应式',
    focus: '只补 storeToRefs 的导入和解构。',
    scaffold: {
      label: 'src/views/CounterPanel.vue',
      lang: 'vue',
      source: `<script setup>
import { useCounterStore } from '../stores/counter'
// TODO 1：导入 storeToRefs

const counter = useCounterStore()

// TODO 2：用 storeToRefs 取 count 和 double
// const { count, double } = ...

// action 可以直接解构
const { increment, reset } = counter
</script>

<template>
  <p>{{ count }} / 双倍：{{ double }}</p>
  <button @click="increment">加一</button>
  <button @click="reset">重置</button>
</template>`
    },
    steps: [
      '补导入和解构。',
      '点击加一，确认页面数字变化。',
      '把 storeToRefs 改成直接解构，观察数字是否冻结。'
    ],
    checks: [
      'count 在模板里直接可用，并保持响应式。',
      'action 仍从 counter 上取，不塞进 storeToRefs。'
    ],
    answer: '`import { storeToRefs } from "pinia"`；`const { count, double } = storeToRefs(counter)`。'
  },

  'setup-store': {
    title: '把笔记 store 改成 setup 写法',
    focus: '只补 ref、computed 和 return。',
    scaffold: {
      label: 'src/stores/note.js',
      lang: 'js',
      source: `import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useNoteStore = defineStore('note', () => {
  // TODO 1：notes 用 ref([])，keyword 用 ref('')
  const notes = []
  const keyword = ''

  // TODO 2：filtered 用 computed，按 keyword 过滤
  const filtered = []

  function add(text) {
    const value = text.trim()
    if (!value) return
    notes.push({ id: Date.now(), text: value })
  }

  // TODO 3：返回 notes、keyword、filtered、add
})`
    },
    steps: [
      '补 ref、computed 和 return。',
      '在组件里绑定 keyword 并显示 filtered。',
      '输入关键词，确认列表即时过滤。'
    ],
    checks: [
      '组件能拿到 notes、keyword、filtered、add。',
      '没有使用 this，也没有忘记 return。'
    ],
    answer: '`const notes = ref([])`、`const keyword = ref("")`；filtered 用 computed 过滤；最后 `return { notes, keyword, filtered, add }`。'
  },

  'plugins': {
    title: '只持久化需要的 store',
    focus: '只补插件的读取、订阅和写入。',
    scaffold: {
      label: 'src/stores/plugins/persist.js',
      lang: 'js',
      source: `export function persistPlugin({ store, options }) {
  // 没开启 persist 的 store 直接跳过
  if (!options.persist) return

  const key = 'pinia:' + store.$id
  const saved = localStorage.getItem(key)

  // TODO 1：有 saved 时解析并 $patch 回 store
  // TODO 2：用 $subscribe 在变更时写回 localStorage
}`
    },
    steps: [
      '补读取和写入，解析失败要清理坏数据。',
      '在 main.js 注册插件，并给 store 加 persist: true。',
      '刷新页面，确认状态还在；再关掉 persist 对比。'
    ],
    checks: [
      '刷新后持久化的 store 恢复，未开启的 store 不恢复。',
      'loading、error 这类临时状态没有被写入。'
    ],
    answer: '读取时 `store.$patch(JSON.parse(saved))`；订阅用 `store.$subscribe((_m, state) => localStorage.setItem(key, JSON.stringify(state)), { detached: true })`。'
  },

  'composing-stores': {
    title: '让结算 store 组合用户和购物车',
    focus: '只补 getter/action 里对另外两个 store 的调用。',
    scaffold: {
      label: 'src/stores/checkout.js',
      lang: 'js',
      source: `import { defineStore } from 'pinia'
// TODO 1：导入 useCartStore 和 useUserStore

export const useCheckoutStore = defineStore('checkout', {
  state: () => ({
    message: ''
  }),

  getters: {
    summary() {
      // TODO 2：返回“用户名：件数，合计金额”
      return ''
    }
  },

  actions: {
    submit() {
      // TODO 3：未登录或空购物车时写 message；否则提示已提交
    }
  }
})`
    },
    steps: [
      '补两个 store 的导入和调用。',
      '在组件里显示 summary 并触发 submit。',
      '切换登录状态和购物车，验证提示分支。'
    ],
    checks: [
      'store 之间没有在模块顶层互相实例化。',
      '结算页面只调用 checkout 的 action。'
    ],
    answer: '在 getter/action 内部调用 `const cart = useCartStore(); const user = useUserStore()`，再组合 `cart.count`、`cart.total`、`user.isLoggedIn`。'
  }
}
