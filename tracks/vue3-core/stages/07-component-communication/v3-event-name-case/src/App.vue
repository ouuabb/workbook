<script setup>
import { ref } from 'vue'
import DraftEditor from './components/DraftEditor.vue'

const status = ref('未保存')
const wrong = ref('对照监听还没有触发')
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.2.3 · 事件名大小写</p>
      <h1>camelCase 发出，kebab-case 监听</h1>
      <p class="hint">
        脚本里声明 <code>saveDraft</code>，模板里写 <code>@save-draft</code>；写错大小写时监听器就找不到对应事件。
      </p>
      <div class="box">
        <p class="small">正确监听：@save-draft</p>
        <DraftEditor @save-draft="status = '已保存'" />
        <p class="value">状态：<strong>{{ status }}</strong></p>
      </div>
      <div class="box">
        <p class="small">错误对照：@savedraft（故意写错）</p>
        <DraftEditor @savedraft="wrong = '收到了（不应该发生）'" />
        <p class="small">对照监听结果：{{ wrong }}</p>
      </div>
    </section>
  </main>
</template>
