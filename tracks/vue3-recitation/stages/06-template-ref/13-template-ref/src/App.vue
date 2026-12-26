<script setup>
import { nextTick, onMounted, onUpdated, ref, watch } from 'vue'
import TemplateChild from './TemplateChild.vue'

const name = ref('小林')
const list = ['A', 'B', 'C']
const showBox = ref(false)
const showFnRef = ref(true)

// TODO 1：用 ref(null) 声明 nameInput、childRef、boxRef，用 ref([]) 声明 v-for 的 itemRefs（数组），替换下面的占位变量
let nameInput = null
let childRef = null
let itemRefs = null
let boxRef = null

const focusLog = ref('待实现')
const childLog = ref('待实现')
const itemCount = ref(0)
const itemText = ref('待实现')
const boxText = ref('待实现')
const hiddenText = ref('待实现')
const beforeTickText = ref('待实现')
const updatedText = ref('待实现')
const postText = ref('待实现')
const mountedText = ref('待实现')
const fnRefText = ref('待实现')

// TODO 2：实现 focusInput，调用 nameInput.value.focus()，并把 focusLog 写成“输入框已聚焦”
function focusInput() {
  focusLog.value = '待实现'
}

// TODO 3：实现 callChild，调用 childRef.value.reset()；reset 完成后由 reset-done 事件写入“子组件已重置”
function callChild() {
}

// TODO 4：实现 readItems，读取 itemRefs.value 的元素个数和文本，写入 itemCount 和 itemText
function readItems() {
  itemCount.value = 0
  itemText.value = '待实现'
}

// TODO 5：实现 showBoxNow 和 hideBoxNow：切换 showBox 后先同步读取 boxRef.value 写入 beforeTickText（不存在写 'null'，存在写其 textContent），再 await nextTick()；显示时把新的 boxRef.value.textContent 写入 boxText，隐藏后把 boxRef.value === null 写入 hiddenText
async function showBoxNow() {
  beforeTickText.value = '待实现'
  boxText.value = '待实现'
}

async function hideBoxNow() {
  beforeTickText.value = '待实现'
  hiddenText.value = '待实现'
}

// TODO 6：实现 setFnRef，元素挂载时写入 el.textContent，元素卸载（el 为 null）时写入“已卸载”
function setFnRef(el) {
  fnRefText.value = '待实现'
}

// TODO 7：在 onUpdated 里读取 boxRef.value：盒子存在时写入盒子文本，不存在时写入“盒子已隐藏”
onUpdated(() => {
  updatedText.value = '待实现'
})

// TODO 8：用 onMounted 在挂载完成后读取 nameInput.value，把它的 tagName 和 value 拼成“标签名：当前值”写入 mountedText
onMounted(() => {
  mountedText.value = '待实现'
})

// TODO 9：用 watch 监听 showBox 并设置 { flush: 'post' }，在 DOM 更新后把盒子状态写入 postText：显示时写盒子文本，隐藏时写“盒子已隐藏”
watch(showBox, () => {
  postText.value = '待实现'
})
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-6.1 · 模板 ref</p>
      <h1>模板 ref</h1>
      <p class="hint">
        模板 ref 在挂载后拿到 DOM 或组件实例；数据变化后读新 DOM 要等 nextTick。
      </p>
      <h2>1. 元素 ref</h2>
      <div class="row">
        <label>
          姓名
          <input ref="nameInput" v-model="name" />
        </label>
        <button type="button" @click="focusInput">聚焦输入框</button>
      </div>
      <p class="value">{{ focusLog }}</p>
      <p class="value">onMounted 读到的输入框：{{ mountedText }}</p>
      <h2>2. 组件 ref</h2>
      <TemplateChild ref="childRef" @reset-done="childLog = '子组件已重置'" />
      <div class="row">
        <button type="button" @click="callChild">调用子组件 reset</button>
      </div>
      <p class="value">{{ childLog }}</p>
      <h2>3. v-for 中的 ref</h2>
      <div class="row">
        <span v-for="item in list" :key="item" ref="itemRefs" class="counter">{{ item }}</span>
      </div>
      <button type="button" @click="readItems">读取列表 ref</button>
      <p class="value">元素个数：{{ itemCount }}；文本：{{ itemText }}</p>
      <h2>4. nextTick 与 v-if</h2>
      <div class="row">
        <button type="button" @click="showBoxNow">显示盒子</button>
        <button type="button" @click="hideBoxNow">隐藏盒子</button>
      </div>
      <div v-if="showBox" ref="boxRef" class="counter">盒子已显示</div>
      <p class="value">boxText：{{ boxText }}；hiddenText：{{ hiddenText }}</p>
      <p class="value">nextTick 前读到的 boxRef：{{ beforeTickText }}</p>
      <p class="value">flush: 'post' 读到的盒子文本：{{ postText }}</p>
      <p class="value">onUpdated 读到的盒子文本：{{ updatedText }}</p>
      <h2>5. 函数 ref</h2>
      <div class="row">
        <span v-if="showFnRef" :ref="setFnRef" class="counter">函数 ref 目标元素</span>
        <button type="button" @click="showFnRef = !showFnRef">切换函数 ref 元素</button>
      </div>
      <p class="value">函数 ref 文本：{{ fnRefText }}</p>
    </section>
  </main>
</template>
