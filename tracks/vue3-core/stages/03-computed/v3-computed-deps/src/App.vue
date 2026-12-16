<script>
import { computed, reactive } from 'vue'

export default {
  name: 'ComputedDepsExercise',
  setup() {
    const items = reactive([
      { name: 'A', price: 10, qty: 2 },
      { name: 'B', price: 5, qty: 3 },
    ])

    // TODO：用 computed 和 reduce 累计 price * qty，初值写 0
    const total = computed(() => {
      return '待实现'
    })

    // TODO：用 computed 拼出“N 种，共 X 元”
    // 需要读取 items.length 和 total.value
    const summary = computed(() => {
      return '待实现'
    })

    function addItem() {
      items.push({ name: 'C', price: 8, qty: 1 })
    }

    return {
      items,
      total,
      summary,
      addItem,
    }
  },
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-3.1.5 · computed</p>
      <h1>computed 的依赖追踪边界</h1>
      <p class="hint">
        总价和摘要都从 <code>items</code> 派生，改数量或加条目后自动更新。
      </p>
      <p class="value">
        第一项数量：
        <input v-model.number="items[0].qty" type="number" min="0" />
      </p>
      <ul>
        <li v-for="item in items" :key="item.name">
          {{ item.name }} · {{ item.price }} 元 × {{ item.qty }}
        </li>
      </ul>
      <p class="value">摘要：<strong>{{ summary }}</strong></p>
      <p class="controls">
        <button type="button" @click="addItem">加一项</button>
      </p>
    </section>
  </main>
</template>
