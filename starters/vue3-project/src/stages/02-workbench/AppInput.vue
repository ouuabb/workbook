<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 本文件职责：基础输入组件：v-model、$attrs 透传、模板 ref 暴露 focus。
 * 本阶段目标：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。
 * 关键知识点：ref / reactive、toRefs、computed、watch / watchEffect、生命周期、模板 ref、v-model / $attrs、props / emits、具名插槽
 * 阅读顺序：HomeView.vue → useRequestRunner.js → ResponsePanel.vue → AppInput.vue → KeyValueEditor.vue
 *
 * 阅读提示：先看阶段 README，再顺着本文件的注释和数据流读；不要只看最后的模板。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 ref 是什么](https://cordis.234.wiki/notes/9b581499-812c-413f-84e2-635201f7f6b1)
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 ref 与 reactive 对比](https://cordis.234.wiki/notes/db6a35d7-0c01-443e-ad68-97c82e3d2a40)
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 * - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 * - [Vue 3 的 watchEffect 是什么](https://cordis.234.wiki/notes/7ae8aace-3f74-4e00-a06b-932ad694204d)
 * - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 * - [Vue 3 的 ref 如何获取 DOM 与组件实例](https://cordis.234.wiki/notes/ac92f87e-ef37-4a94-a8e5-fa564970bec6)
 * - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 * - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 * - [Vue 3 的 slots 是什么](https://cordis.234.wiki/notes/b5297117-c826-4d75-87b0-548932c6d14b)
 *
 */

import { computed, ref } from 'vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: '',
  },
})

const emit = defineEmits(['update:modelValue'])
const input = ref(null)

// 这里用“可写 computed”把 v-model 拆成两半：
// 读的时候，把父组件传进来的 modelValue 当作值；
// 写的时候，不直接改 props（props 是只读的），而是 emit 一个更新事件。
// 所以模板里可以继续写 v-model="value"，但真正的数据仍然在父组件。
const value = computed({
  get: () => props.modelValue,
  set: (next) => emit('update:modelValue', next),
})

// 父组件可以通过模板 ref 拿到这个组件，再调用 focus。
// defineExpose 是 <script setup> 组件暴露方法的显式边界。
defineExpose({
  focus() {
    input.value?.focus()
  },
})
</script>

<template>
  <!-- v-bind="$attrs" 把 placeholder、aria-label、type 等原样透传给 input。 -->
  <input ref="input" v-bind="$attrs" v-model="value" class="input" />
</template>
