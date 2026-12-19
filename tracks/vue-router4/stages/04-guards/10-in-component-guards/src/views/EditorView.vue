<script setup>
import { computed, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'

const draft = ref('')
const dirty = computed(() => draft.value.trim() !== '')
const leaveLog = ref('还没有离开过')

// TODO: 注册组合式守卫 onBeforeRouteLeave((to, from) => { ... })
// 要求：
// 1) dirty 为真时，用 window.confirm('有未保存内容，确定离开吗？') 询问；
// 2) 用户取消时 return false，并把 leaveLog 记为“已拦截，留在编辑器”；
// 3) 用户确认时把 leaveLog 记为“已放行”，让导航继续；
// 4) dirty 为假时直接继续，不弹确认框。
</script>

<template>
  <section>
    <h2>编辑器（EditorView）</h2>
    <p>在下面输入内容，制造“未保存草稿”，然后点导航离开。</p>
    <textarea v-model="draft" rows="4" cols="40" placeholder="输入一些文字…"></textarea>
    <p>dirty：<code>{{ dirty }}</code></p>
    <p>离开日志：<code>{{ leaveLog }}</code></p>
  </section>
</template>

<style scoped>
textarea { width: 100%; font: inherit; }
</style>
