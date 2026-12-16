<script>
export default {
  name: 'GrandchildBadge',
  // TODO：声明 inject: ['appMeta']，并添加 computed.versionText：
  // 有 appMeta 时返回 appMeta.name + ' / ' + appMeta.version，否则返回“未注入”。
  computed: {}
}
</script>

<template>
  <p class="value">{{ versionText }}</p>
</template>
