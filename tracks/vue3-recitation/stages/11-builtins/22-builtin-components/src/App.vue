<script setup>
import { computed, defineAsyncComponent, ref, shallowRef } from 'vue'
import AsyncGreeting from './AsyncGreeting.vue'
import CacheA from './CacheA.vue'
import CacheB from './CacheB.vue'
import CacheC from './CacheC.vue'

const AsyncBanner = defineAsyncComponent({
  loader: () =>
    new Promise((resolve) => {
      setTimeout(() => resolve(import('./AsyncBanner.vue')), 500)
    }),
})

const teleportDisabled = ref(false)
const teleportCount = ref(0)
const realTeleportTarget = typeof document === 'undefined' ? null : document.getElementById('teleport-target')
const showAsync = ref(false)

const current = shallowRef(CacheA)
const cacheRuleName = ref('include-array')
const ruleKey = ref(0)
const cacheLog = ref([])

const keepAliveRule = computed(() => {
  switch (cacheRuleName.value) {
    case 'include-string':
      return { include: 'CacheA,CacheB' }
    case 'include-regexp':
      return { include: /^Cache[AB]$/ }
    case 'exclude-wins':
      return { include: ['CacheA', 'CacheB'], exclude: 'CacheB' }
    case 'max-lru':
      return { include: ['CacheA', 'CacheB', 'CacheC'], max: 2 }
    default:
      return { include: ['CacheA'] }
  }
})

const currentName = computed(() => {
  if (current.value === CacheA) return 'CacheA'
  if (current.value === CacheB) return 'CacheB'
  return 'CacheC'
})

function switchToA() {
  current.value = CacheA
}

function switchToB() {
  current.value = CacheB
}

function switchToC() {
  current.value = CacheC
}

function setCacheRule(name) {
  cacheRuleName.value = name
  ruleKey.value += 1
  current.value = CacheA
}

function addCacheLog(message) {
  cacheLog.value.push(message)
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-11.1 · 内置组件</p>
      <h1>内置组件</h1>
      <p class="hint">
        Teleport 跨树渲染、Suspense 等待异步依赖、KeepAlive 缓存组件实例。
      </p>

      <h2>1. Teleport</h2>
      <div class="row">
        <button type="button" @click="teleportDisabled = !teleportDisabled">
          {{ teleportDisabled ? '启用 Teleport' : '禁用 Teleport' }}
        </button>
        <button type="button" @click="teleportCount += 1">共享计数 +1</button>
      </div>
      <p class="hint">
        启用时两层内容都按挂载顺序追加到 #teleport-target；禁用时留在当前位置。目标容器在页面底部。
        两层仍与逻辑父组件共享 teleportCount，并保留 App 的 scoped 样式。
      </p>
      <!-- TODO 1：用两个 Teleport 分别把下面两层内容传送到 #teleport-target：
           第一层用 CSS 选择器目标，第二层用真实 DOM 目标 realTeleportTarget；
           两个 Teleport 都绑定 :disabled="teleportDisabled" -->
      <div class="panel-card teleport-scope">
        Teleport 弹层 1（CSS 选择器目标）
        <span class="teleport-note">共享计数：{{ teleportCount }}</span>
      </div>
      <div class="panel-card teleport-scope">
        Teleport 弹层 2（真实 DOM 目标）
        <span class="teleport-note">共享计数：{{ teleportCount }}</span>
      </div>

      <h2>2. Suspense</h2>
      <div class="row">
        <button type="button" @click="showAsync = !showAsync">
          {{ showAsync ? '隐藏异步组件' : '显示异步组件' }}
        </button>
      </div>
      <!-- TODO 2：用 Suspense 包住下面这个异步区域（默认插槽只能有一个直接子节点，已用 div 包好），
           在 #fallback 插槽放“加载中...” -->
      <div class="stack">
        <AsyncGreeting v-if="showAsync" />
        <AsyncBanner v-if="showAsync" />
      </div>

      <h2>3. KeepAlive 规则与缓存</h2>
      <div class="row">
        <button type="button" @click="setCacheRule('include-array')">include 数组（默认 CacheA）</button>
        <button type="button" @click="setCacheRule('include-string')">include 字符串（A,B）</button>
        <button type="button" @click="setCacheRule('include-regexp')">include 正则（A,B）</button>
        <button type="button" @click="setCacheRule('exclude-wins')">exclude 优先（排除 B）</button>
        <button type="button" @click="setCacheRule('max-lru')">max 2（LRU）</button>
      </div>
      <p class="hint">
        当前规则：<strong>{{ cacheRuleName }}</strong>；切换规则会重置缓存并从 CacheA 开始。
      </p>
      <div class="row">
        <button type="button" @click="switchToA">显示 CacheA</button>
        <button type="button" @click="switchToB">显示 CacheB</button>
        <button type="button" @click="switchToC">显示 CacheC</button>
      </div>
      <p class="value">当前组件：<strong>{{ currentName }}</strong></p>
      <!-- TODO 3：用 KeepAlive 包住动态组件（直接子节点必须解析为组件实例，这里用 component :is），
           绑定 keepAliveRule 并以 ruleKey 作为 key 重置规则缓存 -->
      <component :is="current" @log="addCacheLog" />

      <h2>缓存日志</h2>
      <ul class="logs">
        <li v-for="(item, index) in cacheLog" :key="index">{{ item }}</li>
      </ul>
    </section>
  </main>
</template>

<style scoped>
.teleport-note {
  margin-left: 8px;
  color: #b45309;
}
</style>
