<script>
import GrandchildBadge from './GrandchildBadge.vue'

export default {
  name: 'ChildLayout',
  components: { GrandchildBadge },
  props: {
    overrideTheme: { type: Boolean, default: true }
  },
  provide() {
    return this.overrideTheme ? { theme: 'dark' } : {}
  }
}
</script>

<template>
  <div class="panel" style="margin-top: 16px">
    <h2>ChildLayout（中间层）</h2>
    <p class="hint">{{ overrideTheme ? '本层提供 theme = dark' : '本层不提供 theme，交给 App 的 light' }}</p>
    <GrandchildBadge />
  </div>
</template>
