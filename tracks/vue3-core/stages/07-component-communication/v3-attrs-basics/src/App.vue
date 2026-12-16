<script setup>
import TextField from './components/TextField.vue'
import TextFieldForward from './components/TextFieldForward.vue'
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.3.3 · $attrs</p>
      <h1>未声明为 prop 的属性去了哪里</h1>
      <p class="hint">
        默认情况下，没被声明成 props 的属性会透传到组件根元素；可以关闭自动透传，再手动绑定到指定元素。
      </p>
      <p class="small">默认透传（红框应落在 label 上）：</p>
      <TextField label="默认透传" placeholder="这段占位不会出现在 input 上" class="demo-input" />
      <p class="small">手动转发（完成 TODO 后红框和占位应出现在 input 上）：</p>
      <TextFieldForward label="手动转发" placeholder="这段占位应该出现在 input 上" class="demo-input" />
      <p class="small">打开浏览器开发者工具 Elements 面板，观察 class 与 placeholder 的落点。</p>
    </section>
  </main>
</template>
