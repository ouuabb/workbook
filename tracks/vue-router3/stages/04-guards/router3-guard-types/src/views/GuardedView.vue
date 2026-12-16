<template>
  <section class="panel">
    <h2>带三类守卫的页面</h2>
    <p>进入和离开时组件内守卫都会向日志追加记录。</p>
  </section>
</template>

<script>
import { guardLog } from '../guardLog'

export default {
  name: 'GuardedView',
  beforeRouteEnter(to, from, next) {
    guardLog.push('component:beforeRouteEnter ' + from.path + ' -> ' + to.path)
    next()
  },
  beforeRouteLeave(to, from, next) {
    guardLog.push('component:beforeRouteLeave ' + from.path + ' -> ' + to.path)
    next()
  },
}
</script>
