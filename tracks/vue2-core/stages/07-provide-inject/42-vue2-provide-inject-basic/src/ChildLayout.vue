<script>
import GrandchildBadge from './GrandchildBadge.vue'

export default {
  name: 'ChildLayout',
  components: { GrandchildBadge }
}
</script>

<template>
  <div class="panel" style="margin-top: 16px">
    <h2>ChildLayout（中间层）</h2>
    <p class="hint">这一层既不接收 appMeta，也不透传 props。</p>
    <GrandchildBadge />
  </div>
</template>
