<script setup>
import { computed, toRefs } from 'vue'

// TODO 1：用 defineProps 声明：
//   name：String，required: true，validator 要求 value.length >= 2
//   count：Number，默认 1
//   tags：Array，默认工厂函数 () => ['Vue']
//   nickname：String，默认 '默认昵称'（父级会显式传 null）
//   enabled：Boolean，默认 true（父级不传）
//   multiWord：String，默认 '多词 prop 默认值'（父级用 multi-word-prop 传入）
//   onProfileReady：Function，默认 null（父级传入的函数 prop）
const props = defineProps({})
const emit = defineEmits(['rename', 'log', 'add-tag'])

// TODO 2：把占位改成 const { name } = props，得到解构快照
const name = '待实现'

// TODO 3：用 computed 派生 tagSummary，返回 props.tags 拼接成的文本
const tagSummary = computed(() => '待实现')

// TODO 4：用 toRefs(props) 解构 name 为 nameRef，保持响应式
const nameRef = '待实现'

// TODO 5：实现 addTag：直接调用 props.tags.push('新标签')
// 这只是用来观察对象/数组内部修改会污染父级状态的反模式
function addTag() {
}

// TODO 6：实现 requestAddTag：调用 emit('add-tag')，由父组件修改自己的 tags
function requestAddTag() {
}

// TODO 7：实现 askRename：调用 emit('rename')
function askRename() {
}

// TODO 8：实现 notifyReady：调用父级传入的函数 prop，把子组件当前的 props.name 和 props.tags 作为参数传给父组件
function notifyReady() {
}
</script>

<template>
  <div class="counter">
    <p class="value">
      props.name：<strong>{{ props.name ?? '待实现' }}</strong>；解构快照：<strong>{{ name }}</strong>；toRefs：<strong>{{ nameRef ?? '待实现' }}</strong>
    </p>
    <p class="value">
      count（未传时用默认值）：<strong>{{ props.count ?? '待实现' }}</strong>；enabled（Boolean 默认）：<strong>{{ props.enabled ?? '待实现' }}</strong>
    </p>
    <p class="value">
      nickname：<strong>{{ props.nickname === null ? 'null（默认值未触发）' : (props.nickname ?? '待实现') }}</strong>；multiWord（多词 prop）：<strong>{{ props.multiWord ?? '待实现' }}</strong>
    </p>
    <p class="value">tags（computed 派生）：<strong>{{ tagSummary }}</strong></p>
    <div class="row">
      <button type="button" @click="addTag">直接 push 标签（反模式）</button>
      <button type="button" @click="requestAddTag">请求父级追加标签</button>
      <button type="button" @click="askRename">请求改名</button>
      <button type="button" @click="notifyReady">通知父组件已就绪</button>
    </div>
  </div>
</template>
