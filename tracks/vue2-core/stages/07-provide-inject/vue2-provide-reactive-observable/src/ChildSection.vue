<script>
import GrandchildCard from './GrandchildCard.vue'

export default {
  name: 'ChildSection',
  components: { GrandchildCard }
}
</script>

<template>
  <div class="panel" style="margin-top: 16px">
    <h2>ChildSection（中间层）</h2>
    <p class="hint">这一层没有接收 theme，主题由孙组件直接注入。</p>
    <GrandchildCard />
  </div>
</template>
