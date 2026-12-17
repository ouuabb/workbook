<script setup>
// TODO：删除下面只读的 defineProps，改用 defineModel() 与 defineModel('title') 声明两个 v-model。
const props = defineProps({
  modelValue: { type: String, default: '' },
  title: { type: String, default: '' },
})
</script>

<template>
  <div class="fields">
    <!-- TODO：两个输入框分别用 v-model 绑定两个 defineModel 返回的 ref。 -->
    <label class="field">
      <span>正文</span>
      <input :value="props.modelValue" placeholder="输入正文" />
    </label>
    <label class="field">
      <span>标题</span>
      <input :value="props.title" placeholder="输入标题" />
    </label>
  </div>
</template>
