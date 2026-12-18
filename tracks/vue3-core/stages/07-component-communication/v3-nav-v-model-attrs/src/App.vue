<script setup>
import { ref } from 'vue'
import TitleInput from './TitleInput.vue'
import Field from './Field.vue'

const title = ref('')
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.3 · v-model 与 $attrs</p>
      <h1>v-model 与 $attrs：双向绑定和属性透传</h1>
      <TitleInput v-model:title="title" />
      <p class="value">父组件标题：{{ title }}</p>
      <button type="button" @click="title = '默认标题'">设为默认</button>
      <Field placeholder="备注" />
    </section>
  </main>
</template>
