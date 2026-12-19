<script setup>
import { reactive, toRefs } from 'vue'

// TODO：声明 profile = reactive({ name: '', city: '' })
// TODO：用 toRefs(profile) 解构出 name 与 city
// TODO：实现 setCity()，把 city.value 设为“杭州”
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.3 · ref 与 reactive</p>
      <h1>ref 与 reactive：选型与互相转换</h1>
      <label>
        名字
        <input v-model="name" placeholder="输入名字" />
      </label>
      <label>
        城市
        <input v-model="city" placeholder="输入城市" />
      </label>
      <p class="value">预览：{{ name }} · {{ city }}</p>
      <button type="button" @click="setCity?.()">更新预览</button>
    </section>
  </main>
</template>
