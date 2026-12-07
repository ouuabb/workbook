<script setup>
/**
 * 显示设置子页面。
 *
 * ui store 是独立的 Pinia store。
 * 修改后根组件和所有页面立即生效。
 */
import { useUiStore } from '../../stores/ui.js'

const ui = useUiStore()
</script>

<template>
  <div class="panel">
    <h2>显示</h2>
    <p class="muted">当前密度：{{ ui.density }}</p>

    <label class="check">
      <input v-model="ui.compact" type="checkbox" />
      使用紧凑行距
    </label>

    <label class="check">
      <input v-model="ui.showTips" type="checkbox" />
      显示提示文字
    </label>

    <p v-if="ui.showTips" class="hint">
      这是最轻量的设置页：没有主题切换，也没有多余的装饰。
    </p>
  </div>
</template>
