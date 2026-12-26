<script setup>
import { computed, reactive, ref } from 'vue'

const price = ref(12)
const quantity = ref(2)
const useDiscount = ref(false)
const discount = ref(0.8)
const user = reactive({ first: '林', last: '小' })

// TODO 1：用 computed 计算 total = price * quantity
const total = ref('待实现')

// TODO 2：用 computed 拼接 fullName = user.first + user.last
const fullName = '待实现'

// TODO 3：用 computed 实现 discountPrice：useDiscount 为 true 时用 discount 计算，否则返回 total
const discountPrice = ref('待实现')

// TODO 4：创建可写 computed nickname：get 读 user.first，set 写 user.first
const nickname = ref('待实现')

// TODO 5：实现 methodTotal()：每次调用让 methodCalls 加 1，并返回 price * quantity
const methodCalls = ref(0)
const methodValue = ref('待实现')
function methodTotal() {
  return '待实现'
}

// TODO 6：创建 computed cachedTotal：getter 内让 computedRunCount 加 1，并返回 price * quantity
let computedRunCount = 0
const readTick = ref(0)
const cachedTotal = ref('待实现')

function getComputedRunCount() {
  void readTick.value
  return computedRunCount
}

function rename() {
  user.first = user.first === '林' ? '王' : '林'
}

function setNickname() {
  nickname.value = nickname.value === '林' ? '王' : '林'
}

function callMethodFiveTimes() {
  for (let i = 0; i < 5; i += 1) {
    methodValue.value = methodTotal()
  }
}

function readComputedFiveTimes() {
  for (let i = 0; i < 5; i += 1) cachedTotal.value
  readTick.value += 1
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-3.1 · computed</p>
      <h1>computed 计算属性</h1>
      <p class="hint">
        computed 按依赖缓存，默认只读；需要写入时用 get 和 set。
      </p>
      <div class="row">
        <label>
          单价
          <input type="number" v-model.number="price" aria-label="单价" />
        </label>
        <label>
          数量
          <input type="number" v-model.number="quantity" aria-label="数量" />
        </label>
      </div>
      <p class="value">total：<strong>{{ total }}</strong></p>
      <p class="value">fullName：<strong>{{ fullName }}</strong>；nickname：<strong>{{ nickname }}</strong></p>
      <div class="row">
        <label>
          折扣
          <input type="number" step="0.1" v-model.number="discount" aria-label="折扣" />
        </label>
        <label>
          <span><input type="checkbox" v-model="useDiscount" /> 使用折扣</span>
        </label>
      </div>
      <p class="value">discountPrice：<strong>{{ discountPrice }}</strong></p>
      <div class="row">
        <button type="button" @click="rename">改名</button>
        <button type="button" @click="setNickname">写 nickname</button>
      </div>
      <h2>method 与 computed 对比</h2>
      <p class="value">
        method 调用次数：<strong>{{ methodCalls }}</strong>；cachedTotal：<strong>{{ cachedTotal }}</strong>；computed getter 执行次数：<strong>{{ getComputedRunCount() }}</strong>
      </p>
      <p class="value">method 最近返回值：<strong>{{ methodValue }}</strong></p>
      <div class="row">
        <button type="button" @click="callMethodFiveTimes">调用 method 5 次</button>
        <button type="button" @click="readComputedFiveTimes">读取 computed 5 次</button>
      </div>
    </section>
  </main>
</template>
