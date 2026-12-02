// 多文件示例的配套源码。键名对应 lessons.js 里的 slug。
// 页面会把这些文件按“配套文件”逐个渲染，保证 import 能落地。
export default {
  slots: [
    {
      label: 'src/components/ProductCard.vue',
      lang: 'vue',
      source: `<script setup>
// 子组件只声明自己需要的 prop，不关心父级还有多少数据
defineProps({
  product: { type: Object, required: true }
})
</script>

<template>
  <article class="product-card">
    <div class="product-mark" :style="{ background: product.color }">
      {{ product.mark }}
    </div>
    <h3>{{ product.name }}</h3>
    <p>{{ product.desc }}</p>
    <strong>¥{{ product.price }}</strong>
    <!-- 把 specs 作为 slot prop 回传，父级决定怎么渲染 -->
    <slot :specs="product.specs" />
  </article>
</template>`
    },
    {
      label: 'src/components/LifecycleChild.vue',
      lang: 'vue',
      source: `<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

// 模板 ref：只有挂载后才能拿到真实 DOM
const line = ref(null)

onMounted(() => {
  console.log('LifecycleChild mounted')
  line.value?.focus()
})

onUnmounted(() => {
  console.log('LifecycleChild unmounted')
})

// 父组件可以通过 ref 调用这个方法
defineExpose({
  focusLine: () => line.value?.focus()
})
</script>

<template>
  <div class="lifecycle-child">
    <label>
      草稿（切换后 KeepAlive 会保留）
      <input ref="line" placeholder="输入几个字" />
    </label>
  </div>
</template>`
    }
  ],

  'pinia-core': [
    {
      label: 'src/stores/counter.js',
      lang: 'js',
      source: `import { defineStore } from 'pinia'

// Options Store 写法；重点是所有写入都收进 action
export const useCounterStore = defineStore('counter', {
  state: () => ({
    count: 0,
    step: 2,
    pending: false
  }),
  getters: {
    double: (state) => state.count * 2,
    isEven: (state) => state.count % 2 === 0
  },
  actions: {
    increment() {
      this.count += this.step
    },
    async incrementAsync() {
      if (this.pending) return
      this.pending = true
      await new Promise((resolve) => setTimeout(resolve, 500))
      this.count += 1
      this.pending = false
    },
    reset() {
      this.$reset()
    }
  }
})`
    }
  ],

  'pinia-modules': [
    {
      label: 'src/stores/playground.js',
      lang: 'js',
      source: `import { defineStore } from 'pinia'

// 便签模块：只关心 notes
export const usePlaygroundStore = defineStore('playground', {
  state: () => ({
    notes: [
      { id: 'n-1', text: '把 store 当成状态容器', mood: 'calm' },
      { id: 'n-2', text: '一个 store 只负责一个领域', mood: 'idea' }
    ]
  }),
  getters: {
    counts: (state) => ({
      all: state.notes.length,
      idea: state.notes.filter((note) => note.mood === 'idea').length
    })
  },
  actions: {
    addNote({ text, mood = 'idea' }) {
      this.notes.unshift({
        id: 'n-' + Date.now(),
        text,
        mood
      })
    }
  }
})`
    },
    {
      label: 'src/stores/progress.js',
      lang: 'js',
      source: `import { defineStore } from 'pinia'

// 进度模块：和便签完全解耦，方便单独测试
export const useProgressStore = defineStore('progress', {
  state: () => ({
    completed: []
  }),
  actions: {
    toggle(slug) {
      if (this.completed.includes(slug)) {
        this.completed = this.completed.filter((item) => item !== slug)
      } else {
        this.completed.push(slug)
      }
    }
  }
})`
    }
  ]
}
