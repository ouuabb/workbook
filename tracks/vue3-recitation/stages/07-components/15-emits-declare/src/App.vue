<script setup>
import { ref } from 'vue'
import EmitChild from './EmitChild.vue'

// saveLog 原样记录每次 save 事件收到的 payload，用来观察校验失败时事件仍然会到达
const saveLog = ref([])
// acceptedLog 是父组件显式业务判断后真正接受的记录
const acceptedLog = ref([])
const ignoredCount = ref(0)
const cancelCount = ref(0)

function onSave(value) {
  saveLog.value.push(value)
  // 显式业务判断：空字符串事件已经发出并到达父组件，父组件自行决定不保存
  if (value.trim() === '') {
    ignoredCount.value += 1
    return
  }
  acceptedLog.value.push(value)
}

function onCancel() {
  cancelCount.value += 1
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-7.2 · emits</p>
      <h1>自定义事件</h1>
      <p class="hint">
        子组件声明并 emit 事件，父组件用 @ 监听；未声明的监听会进入 $attrs。
        validator 返回 false 只会警告，不会阻止事件发出，空值处理要由父组件显式判断。
      </p>
      <EmitChild
        data-from-parent="父级透传"
        @save="onSave"
        @cancel="onCancel"
        @ping="() => {}"
      />
      <p class="value muted">ping 未声明，仅用于观察子组件 $attrs 里的 onPing，子组件不会触发它。</p>
      <h2>父组件收到的内容</h2>
      <p class="value">save 事件原文：{{ saveLog.length ? saveLog.map((value) => JSON.stringify(value)).join(' / ') : '暂无' }}</p>
      <p class="value">save 已保存（显式忽略空值）：{{ acceptedLog.length ? acceptedLog.join(' / ') : '暂无' }}</p>
      <p class="value">已忽略的空保存次数：{{ ignoredCount }}</p>
      <p class="value">cancel 次数：{{ cancelCount }}</p>
    </section>
  </main>
</template>
