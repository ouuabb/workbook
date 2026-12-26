<script setup>
import { ref } from 'vue'
import AttrsChild from './AttrsChild.vue'

const count = ref(0)
const nullValue = null
const undefinedValue = undefined
const falseValue = false
const rawHtml = ref('<strong>加粗文本</strong>')
const active = ref(true)
const size = ref(18)
const boxAttrs = ref({ title: '提示', 'data-role': 'demo' })
const classList = ['counter', 'highlight']
const attrName = 'data-dynamic'
const attrValue = ref('动态属性值')
const objectHandlers = {
  click: () => record('object'),
}
const log = ref([])

function record(value) {
  if (value && typeof value === 'object') {
    log.value.push('event:' + value.type)
  } else {
    log.value.push('value:' + value)
  }
}

function toggleDemo() {
  active.value = !active.value
  size.value = size.value === 18 ? 22 : 18
}

function toggleBoxAttrs() {
  boxAttrs.value = {
    ...boxAttrs.value,
    title: boxAttrs.value.title === '提示' ? '已切换提示' : '提示',
  }
}

function toggleDynamicAttr() {
  attrValue.value = attrValue.value === '动态属性值' ? '已切换动态值' : '动态属性值'
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-10.1 · 模板语法</p>
      <h1>模板语法</h1>
      <p class="hint">
        插值只接受表达式；普通插值转义 HTML，v-html 原样渲染。
      </p>

      <h2>1. 插值与 v-html</h2>
      <!-- TODO 1：用插值展示 count、nullValue、undefinedValue、falseValue；
           再用普通插值展示 rawHtml，并用 v-html 把 rawHtml 渲染成 HTML 内容 -->
      <p class="value">TODO 1：在这里完成插值与 v-html 示例</p>

      <h2>2. v-bind 属性绑定</h2>
      <div class="stack">
        <div :class="classList">class 数组示例：counter + highlight</div>
        <!-- TODO 2：给下面 div 绑定 id（demo）、对象形式的 active class、由 size 得到的 fontSize 样式，并绑定整个 boxAttrs 对象 -->
        <div class="counter">绑定属性示例</div>
        <!-- TODO 3：用动态参数把 attrName 变量对应的属性绑定为 attrValue -->
        <div class="counter">动态参数示例</div>
      </div>
      <div class="row">
        <button type="button" @click="toggleDemo">切换 active 与字号</button>
        <button type="button" @click="toggleBoxAttrs">切换 title 属性</button>
        <button type="button" @click="toggleDynamicAttr">切换动态属性值</button>
      </div>

      <h2>3. v-on 与事件对象</h2>
      <!-- TODO 4：给四个按钮分别绑定：方法引用、括号调用、带参调用、显式 $event -->
      <div class="row">
        <button type="button">传事件对象</button>
        <button type="button">无参调用</button>
        <button type="button">只传 5</button>
        <button type="button">显式 $event</button>
      </div>
      <!-- TODO 5：用对象语法把 objectHandlers 绑定到下面按钮 -->
      <div class="row">
        <button type="button">对象监听</button>
      </div>

      <h2>4. 修饰符</h2>
      <!-- TODO 6：给链接加阻止默认跳转的点击监听，给按钮加只触发一次的点击监听 -->
      <div class="row">
        <a href="#jump">阻止跳转</a>
        <button type="button">只触发一次</button>
      </div>

      <!-- TODO 8：完成 .stop 嵌套点击区：外层点击记录 parent，两个子按钮分别记录 stop-child 和 child，一个用 .stop 阻止冒泡、一个不阻止；
           完成 .self 点击区：区域自身点击记录 self-area，内部按钮点击记录 self-child，外层监听只在事件目标是元素自身时触发 -->
      <div class="counter">
        <p class="value">.stop 嵌套点击区（点击两个子按钮，观察日志是否出现 parent）</p>
        <div class="row">
          <button type="button">子按钮（.stop）</button>
          <button type="button">子按钮（无 .stop）</button>
        </div>
      </div>
      <div class="counter">
        <p class="value">.self 点击区（点击空白或边框记录 self-area；点击内部按钮只记录 self-child）</p>
        <div class="row">
          <button type="button">子按钮（.self 不触发外层）</button>
        </div>
      </div>

      <h2>5. 组件上的事件与 $attrs</h2>
      <p class="hint">
        AttrsChild 声明了 ping 事件；父组件传 @unknown 和 data-extra 时，未声明的监听与额外属性进入子组件的 $attrs。
      </p>
      <!-- TODO 7：给 AttrsChild 绑定 @ping、@unknown 和 data-extra="demo" 三个属性 -->
      <AttrsChild />
      <ul class="logs">
        <li v-for="(item, index) in log" :key="index">{{ item }}</li>
      </ul>
    </section>
  </main>
</template>
