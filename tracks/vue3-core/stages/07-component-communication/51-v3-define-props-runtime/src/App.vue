<script setup>
import { ref } from 'vue'
import InfoPanel from './components/InfoPanel.vue'

const tone = ref('default')
const rows = ref(['通知设置', '隐私设置'])
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.1.2 · defineProps 运行时声明</p>
      <h1>给 props 加上校验规则</h1>
      <p class="hint">
        对象写法可以声明类型、必填、默认值和 <code>validator</code>；校验是开发期提示。
      </p>
      <InfoPanel title="订阅设置" :tone="tone" :rows="rows" />
      <div class="row">
        <button type="button" @click="tone = tone === 'default' ? 'danger' : 'default'">
          切换 tone（当前：{{ tone }}）
        </button>
      </div>
      <p class="small">点击按钮切换，检查页面与控制台的差异。</p>
    </section>
  </main>
</template>
