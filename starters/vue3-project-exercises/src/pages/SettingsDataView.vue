<script setup>
import { useCollectionsStore } from '../stores/collections'
import { useHistoryStore } from '../stores/history'
import { useSettingsStore } from '../stores/settings'
import { useToast } from '../composables/useToast'

const collections = useCollectionsStore()
const history = useHistoryStore()
const settings = useSettingsStore()
const toast = useToast()

function resetAll() {
  if (!window.confirm('清空集合、历史和设置？此操作不可撤销。')) return
  collections.reset()
  history.clear()
  // $patch 一次改多个设置字段；插件会通过 $subscribe 写回 localStorage。
  settings.$patch({ compact: false, timeout: 10000 })
  toast.show('本地数据已重置')
}
</script>

<template>
  <div class="section">
    <div class="section-head">
      <h2>本地数据</h2>
      <span class="hint">{{ collections.count }} 个集合 · {{ history.count }} 条历史</span>
    </div>

    <p class="hint">
      所有数据保存在 localStorage 键 <code>vue3-api-console-v1</code> 中。
      清空后，集合会恢复为一条 JSONPlaceholder 示例。
    </p>

    <div class="actions">
      <button class="btn danger" type="button" @click="resetAll">重置本地数据</button>
    </div>
  </div>
</template>
