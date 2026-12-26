<script setup>
import { computed, reactive, ref, toRaw, watch } from 'vue'

const count = ref(0)
const state = reactive({ count: ref(0) })
const items = [ref(1), ref(2)]
const nested = { count: ref(100) }
const reactiveItems = reactive([ref(200)])

const profile = ref({ name: '小林' })
const rawProfile = toRaw(profile.value)
const label = ref('原值')
const sample = reactive({ label })
const { label: labelSnapshot } = sample
const other = ref(0)
const watchRuns = ref(0)
const doubleCount = computed(() => count.value * 2)
watch(count, () => {
  watchRuns.value += 1
})

// TODO 1：让 count 加 1（脚本里写 .value）
function incrementCount() {}

// TODO 2：让 reactive 对象属性 state.count 加 1（属性上的 ref 自动解包）
function incrementState() {}

// TODO 3：让 items 中第一个 ref 的值加 1
function incrementFirstItem() {}

// TODO 4：让普通对象嵌套的 ref nested.count 加 1（普通对象嵌套的 ref 仍要写 .value）
function incrementNested() {}

// TODO 5：让 reactive 数组元素里的 ref reactiveItems[0] 加 1（数组元素里的 ref 仍要写 .value）
function incrementReactiveItem() {}

// TODO 6：把 profile.value.name 改成“小王”，观察 toRaw 取回的 rawProfile.name 同步变化
function renameProfile() {}

// TODO 7：整体替换 profile.value 为新的对象（name 为“小王”），观察页面更新而 rawProfile 仍是旧对象
function replaceProfile() {}

// TODO 8：直接修改 rawProfile.name 为“小李”，观察页面不会立即更新；再点 other +1，观察渲染出的新值
function mutateRawProfile() {}

// TODO 9：把 sample.label 改成“新值”，观察 label.value 同步变化、解构快照 labelSnapshot 保持“原值”
function changeSampleLabel() {}

// TODO 10：把 other 加 1，观察 count 的 watch 不会重跑（watchRuns 保持）
function bumpOther() {}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-2.1 · ref</p>
      <h1>ref 的读写与解包</h1>
      <p class="hint">
        脚本里用 .value 读写 ref；模板顶层 ref 会自动解包，嵌套在数组、普通对象和 reactive 数组里的 ref 仍要写 .value。
      </p>
      <p class="value">顶层 count：<strong>{{ count }}</strong></p>
      <button type="button" @click="incrementCount">count +1</button>
      <p class="value">reactive 属性里的 ref：<strong>{{ state.count }}</strong></p>
      <button type="button" @click="incrementState">state.count +1</button>
      <p class="value">普通数组里的 ref：<strong>{{ items[0].value }}</strong></p>
      <button type="button" @click="incrementFirstItem">数组第一项 +1</button>
      <p class="value">普通对象嵌套的 ref：<strong>{{ nested.count.value }}</strong></p>
      <button type="button" @click="incrementNested">nested.count +1</button>
      <p class="value">reactive 数组元素里的 ref：<strong>{{ reactiveItems[0].value }}</strong></p>
      <button type="button" @click="incrementReactiveItem">reactiveItems[0] +1</button>
      <p class="value">count 的两倍：<strong>{{ doubleCount }}</strong>；watch 执行次数：<strong>{{ watchRuns }}</strong></p>
      <p class="value">other：<strong>{{ other }}</strong></p>
      <button type="button" @click="bumpOther">other +1（不改 count）</button>
      <p class="value">profile：<strong>{{ profile.name }}</strong>；toRaw 取回的 rawProfile：<strong>{{ rawProfile.name }}</strong></p>
      <div class="row">
        <button type="button" @click="renameProfile">修改 profile.value.name</button>
        <button type="button" @click="replaceProfile">整体替换 profile.value</button>
        <button type="button" @click="mutateRawProfile">直接修改 rawProfile.name</button>
      </div>
      <p class="value">label.value：<strong>{{ label }}</strong>；sample.label：<strong>{{ sample.label }}</strong>；labelSnapshot：<strong>{{ labelSnapshot }}</strong></p>
      <button type="button" @click="changeSampleLabel">修改 sample.label</button>
    </section>
  </main>
</template>
