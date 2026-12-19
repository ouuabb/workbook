<script>
export default {
  name: 'ChildPanel',
  // TODO：声明 title、subtitle、tone、actions 四个 props。
  // title -> String，required: true
  // subtitle -> String，默认“暂无副标题”
  // tone -> String，默认“info”，validator 只允许 info / warn
  // actions -> Array，默认值必须用工厂函数返回空数组
  props: {},
  computed: {
    toneClass() {
      return 'tone-' + (this.tone || 'info')
    }
  }
}
</script>

<template>
  <div class="panel" :class="toneClass" style="margin-top: 16px">
    <h2>{{ title || '（没有收到 title）' }}</h2>
    <p class="hint">{{ subtitle || '（没有收到 subtitle）' }}</p>
    <div class="row">
      <button v-for="action in (actions || [])" :key="action">{{ action }}</button>
    </div>
  </div>
</template>
