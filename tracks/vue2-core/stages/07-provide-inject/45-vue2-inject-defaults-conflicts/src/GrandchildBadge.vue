<script>
export default {
  name: 'GrandchildBadge',
  // TODO：用对象形式声明 inject：
  // appMeta: { from: 'app:meta', default: () => ({ name: '未知应用', version: '0.0.0' }) }
  // theme: { default: 'light' }
  // 并添加 computed.metaText 返回 appMeta.name + ' / ' + appMeta.version。
  computed: {
    metaText() {
      return '未注入'
    }
  }
}
</script>

<template>
  <div>
    <p class="value">appMeta：{{ metaText }}</p>
    <p class="value">theme：{{ theme }}</p>
  </div>
</template>
