// Pinia 课程的配套文件。
// 键名是 lessons.js 里的 slug；页面会把它们渲染成“配套文件”。
export default {
  'state': [
    {
      label: 'src/stores/counter.js',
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
      this.$reset()
    }
  }
})`
    },
    {
      label: 'src/views/CounterPanel.vue',
      lang: 'vue',
      source: `<script setup>
import { useCounterStore } from '../stores/counter'

const counter = useCounterStore()
</script>

<template>
  <!-- 配套页面：直接读取 store 的 state，用 action 修改 -->
  <section>
    <p>{{ counter.label }}：{{ counter.count }}</p>
    <button @click="counter.increment">加一</button>
    <button @click="counter.setStep(2)">步长改成 2</button>
    <button @click="counter.reset">重置</button>
  </section>
</template>`
    }
  ],

  'getters': [
    {
      label: 'src/stores/cart.js',
      lang: 'js',
      source: `import { defineStore } from 'pinia'

// 购物车示例：总价、数量都从 items 派生
export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [
      { id: 1, name: '键盘', price: 399, qty: 1 },
      { id: 2, name: '鼠标', price: 199, qty: 2 }
    ]
  }),

  getters: {
    total: (state) => state.items.reduce((sum, item) => sum + item.price * item.qty, 0),
    count: (state) => state.items.reduce((sum, item) => sum + item.qty, 0),
    isEmpty() {
      return this.items.length === 0
    }
  }
})`
    },
    {
      label: 'src/views/CartPanel.vue',
      lang: 'vue',
      source: `<script setup>
import { useCartStore } from '../stores/cart'

const cart = useCartStore()
</script>

<template>
  <!-- 直接读 getter：模板里不重复计算总价 -->
  <section>
    <p v-if="cart.isEmpty">购物车是空的</p>
    <ul v-else>
      <li v-for="item in cart.items" :key="item.id">
        {{ item.name }} × {{ item.qty }} = {{ item.price * item.qty }} 元
      </li>
    </ul>
    <strong>共 {{ cart.count }} 件，{{ cart.total }} 元</strong>
  </section>
</template>`
    }
  ],

  'actions': [
    {
      label: 'src/stores/todos.js',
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
    {
      label: 'src/views/TodosPanel.vue',
      lang: 'vue',
      source: `<script setup>
import { useTodoStore } from '../stores/todos'

const todos = useTodoStore()
</script>

<template>
  <!-- 组件只触发 action，加载和错误状态都由 store 管理 -->
  <section>
    <button :disabled="todos.loading" @click="todos.load">
      {{ todos.loading ? '加载中…' : '加载任务' }}
    </button>
    <p v-if="todos.error">{{ todos.error }}</p>
    <p>已完成 {{ todos.doneCount }} 个</p>
    <ul>
      <li v-for="item in todos.items" :key="item.id">
        <label>
          <input type="checkbox" :checked="item.done" @change="todos.toggle(item.id)" />
          {{ item.text }}
        </label>
      </li>
    </ul>
  </section>
</template>`
    }
  ],

  'store-to-refs': [
    {
      label: 'src/stores/counter.js',
      lang: 'js',
      source: `import { defineStore } from 'pinia'

// 为 storeToRefs 练习准备的最小 store
export const useCounterStore = defineStore('counter', {
  state: () => ({ count: 0 }),
  getters: {
    double: (state) => state.count * 2
  },
  actions: {
    increment() {
      this.count += 1
    },
    reset() {
      this.$reset()
    }
  }
})`
    }
  ],

  'setup-store': [
    {
      label: 'src/views/NotePanel.vue',
      lang: 'vue',
      source: `<script setup>
import { useNoteStore } from '../stores/note'

const notes = useNoteStore()
</script>

<template>
  <!-- setup store 返回的 ref 在模板里自动解包 -->
  <section>
    <input v-model="notes.keyword" placeholder="筛选笔记" />
    <p v-if="notes.filtered.length === 0">没有匹配的笔记</p>
    <ul>
      <li v-for="note in notes.filtered" :key="note.id">{{ note.text }}</li>
    </ul>
    <button @click="notes.add('新笔记')">加一条</button>
    <button @click="notes.reset">清空</button>
  </section>
</template>`
    }
  ],

  'plugins': [
    {
      label: 'src/stores/user.js',
      lang: 'js',
      source: `import { defineStore } from 'pinia'

export const useUserStore = defineStore(
  'user',
  {
    state: () => ({
      name: '星野',
      isLoggedIn: false
    }),
    actions: {
      login() {
        this.isLoggedIn = true
      },
      logout() {
        this.isLoggedIn = false
      }
    }
  },
  // 第三个参数是插件可读取的 options
  { persist: true }
)`
    },
    {
      label: 'src/main.js',
      lang: 'js',
      source: `import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { persistPlugin } from './stores/plugins/persist'

const app = createApp(App)
const pinia = createPinia()

// 在创建 store 之前注册插件
pinia.use(persistPlugin)
app.use(pinia)
app.mount('#app')`
    }
  ],

  'composing-stores': [
    {
      label: 'src/stores/cart.js',
      lang: 'js',
      source: `import { defineStore } from 'pinia'

// 被组合的购物车 store
export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [
      { id: 1, name: '键盘', price: 399, qty: 1 }
    ]
  }),
  getters: {
    total: (state) => state.items.reduce((sum, item) => sum + item.price * item.qty, 0),
    count: (state) => state.items.reduce((sum, item) => sum + item.qty, 0),
    isEmpty: (state) => state.items.length === 0
  }
})`
    },
    {
      label: 'src/stores/user.js',
      lang: 'js',
      source: `import { defineStore } from 'pinia'

// 被组合的用户 store
export const useUserStore = defineStore('user', {
  state: () => ({
    name: '星野',
    isLoggedIn: true
  })
})`
    },
    {
      label: 'src/views/CheckoutPanel.vue',
      lang: 'vue',
      source: `<script setup>
import { useCheckoutStore } from '../stores/checkout'

const checkout = useCheckoutStore()
</script>

<template>
  <!-- checkout 自己不保存商品，只组合其他 store -->
  <section>
    <p>{{ checkout.summary }}</p>
    <button @click="checkout.submit">提交订单</button>
    <p>{{ checkout.message }}</p>
  </section>
</template>`
    }
  ]
}
