<script setup>
import { ref } from 'vue'
import ModelChild from './ModelChild.vue'

const title = ref('Vue 3')
const label = ref('props')
const note = ref('备注 A')

function toggleNote() {
  note.value = note.value === '备注 A' ? '备注 B' : '备注 A'
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-7.3 · v-model 与 $attrs</p>
      <h1>v-model 与 $attrs</h1>
      <p class="hint">
        默认和具名 v-model 同步值；修饰符交给子组件处理；$attrs 手动透传。
      </p>
      <ModelChild
        v-model="title"
        v-model:label.upper="label"
        class="outer-class"
        style="color: red"
        :data-note="note"
      />
      <h2>父组件状态</h2>
      <p class="value">title：<strong>{{ title }}</strong>；label：<strong>{{ label }}</strong></p>
      <p class="value">note：<strong>{{ note }}</strong></p>
      <button type="button" @click="toggleNote">切换备注</button>
    </section>
  </main>
</template>
