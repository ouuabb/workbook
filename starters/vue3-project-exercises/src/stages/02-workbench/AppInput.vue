<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 本文件职责：基础输入组件：v-model、$attrs 透传、模板 ref 暴露 focus。
 * 本阶段目标：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。
 * 关键知识点：ref / reactive、toRefs、computed、watch / watchEffect、生命周期、模板 ref、v-model / $attrs、props / emits、具名插槽
 * 阅读顺序：HomeView.vue → useRequestRunner.js → ResponsePanel.vue → AppInput.vue → KeyValueEditor.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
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

/*
 * 练习指导 · 阶段 02（本文件已完成，是样板，不是 TODO）
 *
 * 本文件练什么：一个“像原生 input”的自定义组件由哪几层组成。
 *   1. v-model：外部 v-model 展开成 :modelValue + @update:modelValue；
 *      组件内用可写 computed 把两者接起来（get 读 prop，set 发 emit）。
 *   2. $attrs：defineOptions({ inheritAttrs: false }) 后，placeholder / aria-label /
 *      type / @keyup.enter 这类属性不会自动落在根节点，需要 v-bind="$attrs" 显式透传。
 *   3. 模板 ref + defineExpose：父组件想调 focus()，必须由子组件显式暴露。
 *
 * 在哪些地方被使用：HomeView 的 URL 输入、CollectionsView 的搜索/名称、
 * CollectionDetailView、RequestDetailView、EnvironmentsView、SettingsGeneralView。
 *
 * 验收（改坏任一处都能观察到）：
 *   - 在 HomeView 输入 URL，draft.url 跟着变（v-model 生效）；
 *   - placeholder 和 aria-label 出现在真实 <input> 上（$attrs 生效）；
 *   - 刷新 / 进入页面时 URL 输入框自动聚焦（defineExpose + focus 生效）。
 *
 * 常见错误：
 *   - 删掉 inheritAttrs: false：$attrs 同时落在组件根节点和 input 上，出现重复属性；
 *   - computed 只写 get 不写 set：输入时报 “computed value is readonly”；
 *   - 直接改 props.modelValue：违反单向数据流，值会回弹。
 *
 * 参考版：starters/vue3-project/src/stages/02-workbench/AppInput.vue
 * 本阶段不要改这个文件；需要新能力时先想清楚是不是该由父级状态解决。
 */
</script>

<template>
  <!-- v-bind="$attrs" 把 placeholder、aria-label、type 等原样透传给 input。 -->
  <input ref="input" v-bind="$attrs" v-model="value" class="input" />
</template>
