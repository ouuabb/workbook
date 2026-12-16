<script setup>
import { useNotices } from './useNotices.js'

const { items, push, dismiss, clear } = useNotices()
</script>

<template>
  <div>
    <div class="row">
      <button type="button" @click="push('第 ' + (items.length + 1) + ' 条提示')">发一条提示</button>
      <button type="button" @click="clear">全部清掉</button>
    </div>
    <ul v-if="items.length" class="value">
      <li v-for="item in items" :key="item.id">
        {{ item.text }}
        <button type="button" @click="dismiss(item.id)">关闭</button>
      </li>
    </ul>
    <p v-else class="hint">当前没有提示</p>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}
ul {
  padding-left: 20px;
}
</style>
