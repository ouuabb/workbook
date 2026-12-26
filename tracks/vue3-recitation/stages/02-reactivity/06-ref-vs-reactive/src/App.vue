<script setup>
import { reactive, ref, toRef, toRefs } from 'vue'

const user = ref({ name: '小林', city: '杭州' })
const form = reactive({ count: 0, note: '原值' })

const plain = { count: 0 }
const plainCount = toRef(plain, 'count')
const refreshTick = ref(0)

// TODO 1：用 toRef(form, 'count') 得到 count，并替换下面的占位
const count = ref('待实现')

// TODO 2：用 toRefs(form) 解构出 note，并替换下面的占位
const note = ref('待实现')

// TODO 3：把 user.value 整体替换为 { name: '新用户', city: '上海' }
function replaceUser() {}

// TODO 4：通过 toRef 得到的 count 加 1
function incrementCount() {}

// TODO 5：通过 toRefs 解构出的 note 改成“已同步”
function editNote() {}

// 直接改普通对象上的属性，不经过 reactive 代理，不会触发更新
function changePlainCount() {
  plain.count += 1
}

// 修改响应式数据引起重新渲染，重新读取 plain.count 和 plainCount
function refreshView() {
  refreshTick.value += 1
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-2.3 · ref 与 reactive</p>
      <h1>ref 与 reactive 的配合</h1>
      <p class="hint">
        整体替换对象用 ref；把 reactive 属性拆成 ref 用 toRef 和 toRefs。
      </p>
      <p class="value">user：<strong>{{ user.name }} / {{ user.city }}</strong></p>
      <p class="value">form.count：<strong>{{ form.count }}</strong>；count：<strong>{{ count }}</strong></p>
      <p class="value">form.note：<strong>{{ form.note }}</strong>；note：<strong>{{ note }}</strong></p>
      <div class="row">
        <button type="button" @click="replaceUser">整体替换 user</button>
        <button type="button" @click="incrementCount">count +1</button>
        <button type="button" @click="editNote">修改 note</button>
      </div>
      <h2>普通对象作为 toRef 的源</h2>
      <p class="value">
        plain.count：<strong>{{ plain.count }}</strong>；plainCount：<strong>{{ plainCount }}</strong>；刷新次数：<strong>{{ refreshTick }}</strong>
      </p>
      <div class="row">
        <button type="button" @click="changePlainCount">改 plain.count</button>
        <button type="button" @click="refreshView">刷新显示</button>
      </div>
    </section>
  </main>
</template>
