<script setup>
import { reactive, ref, toRef } from 'vue'

const draft = reactive({ name: '未命名', description: '' })

// TODO：把下面的占位改成 const name = toRef(draft, 'name')
const name = ref('未命名')

function normalize() {
  // TODO：name.value = name.value.trim() || '未命名'
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.3.2 · toRef</p>
      <h1>toRef 是什么</h1>
      <p class="hint">
        <code>toRef</code> 返回转发到源属性的 ref，不产生新状态。
      </p>
      <input v-model="name" />
      <p class="value">
        draft.name：<strong>{{ draft.name }}</strong>，description 长度：<strong>{{ draft.description.length }}</strong>
      </p>
      <button type="button" @click="normalize">规范化名称</button>
    </section>
  </main>
</template>
