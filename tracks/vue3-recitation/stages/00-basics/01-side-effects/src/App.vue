<script setup>
import { computed, ref, watch, watchEffect } from 'vue'

const price = ref(10)
const quantity = ref(1)

// TODO 1：把 total 改成 computed，根据 price 和 quantity 算出总价
const total = ref('待实现')

const logs = ref([])

// TODO 2：用 watch 监听 total；回调收到 (newValue, oldValue)，
// 变化时把“旧值 → 新值”追加到 logs。完成后替换下面的占位监听。
watch(total, () => {})

const effectLogs = ref([])
const effectRunning = ref(false)
let stopEffect = null

function startEffect() {
  if (effectRunning.value) return
  // TODO 3：用 watchEffect 自动追踪 total，把自动记录写入 effectLogs：
  // 1. 回调里读取 total.value，追加“当前总价：xxx”；
  // 2. 用回调参数 onCleanup 注册清理，在重跑或停止时追加“清理上一次记录”；
  // 3. 把 watchEffect 返回的停止函数保存到 stopEffect，并把 effectRunning 设为 true。
  // 完成后替换下面的占位实现。
}

function stopEffectRun() {
  if (!effectRunning.value && !stopEffect) return
  if (stopEffect) {
    stopEffect()
    stopEffect = null
  }
  effectRunning.value = false
  effectLogs.value.push('已停止 watchEffect')
}

function addPrice() {
  price.value += 1
}

function addQuantity() {
  quantity.value += 1
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-0.1 · 副作用</p>
      <h1>副作用</h1>
      <p class="hint">
        computed 负责纯计算，watch 和 watchEffect 负责在数据变化后执行副作用。
      </p>
      <div class="row">
        <label>
          单价
          <input type="number" v-model.number="price" />
        </label>
        <label>
          数量
          <input type="number" v-model.number="quantity" />
        </label>
      </div>
      <p class="value">总价：<strong>{{ total }}</strong></p>
      <div class="row">
        <button type="button" @click="addPrice">单价 +1</button>
        <button type="button" @click="addQuantity">数量 +1</button>
      </div>
      <h2>副作用日志</h2>
      <ul class="logs">
        <li v-for="(item, index) in logs" :key="index">{{ item }}</li>
      </ul>
      <p v-if="logs.length === 0" class="muted">还没有日志。</p>
      <h2>watchEffect 自动记录</h2>
      <p class="value">状态：<strong>{{ effectRunning ? '运行中' : '已停止' }}</strong></p>
      <div class="row">
        <button type="button" @click="startEffect">开启 watchEffect</button>
        <button type="button" @click="stopEffectRun">停止 watchEffect</button>
      </div>
      <ul class="logs">
        <li v-for="(item, index) in effectLogs" :key="index">{{ item }}</li>
      </ul>
      <p v-if="effectLogs.length === 0" class="muted">还没有自动记录。</p>
    </section>
  </main>
</template>
