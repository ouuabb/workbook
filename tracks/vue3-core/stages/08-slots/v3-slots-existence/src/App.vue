<script setup>
import { ref } from 'vue'
import CardBox from './components/CardBox.vue'

const showActions = ref(true)
const showFooter = ref(true)
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-8.1.4 · $slots</p>
      <h1>没有传插槽时，不留空壳</h1>
      <p class="hint">
        模板里的 <code>$slots</code> 能告诉子组件某个插槽是否被传入，配合 <code>v-if</code> 可以省掉多余的 DOM 容器。
      </p>
      <div class="row">
        <button type="button" @click="showActions = !showActions">
          切换 actions（当前：{{ showActions ? '传' : '不传' }}）
        </button>
        <button type="button" @click="showFooter = !showFooter">
          切换 footer（当前：{{ showFooter ? '传' : '不传' }}）
        </button>
      </div>
      <CardBox>
        <template v-if="showActions" #actions>
          <button type="button">操作按钮</button>
        </template>
        <p>卡片正文内容。</p>
        <template v-if="showFooter" #footer>
          <p class="small">这是 footer 插槽内容。</p>
        </template>
      </CardBox>
      <p class="small">打开 Elements 面板，观察 .actions 与 .footer 是否还存在。</p>
    </section>
  </main>
</template>
