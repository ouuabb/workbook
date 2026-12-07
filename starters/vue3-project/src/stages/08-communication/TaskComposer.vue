<template>
  <section class="panel">
    <header class="panel-head">
      <h3>新增一项练习</h3>
      <span class="side-note">表单 → emit → 父组件更新</span>
    </header>

    <div class="panel-body">
      <form class="composer" @submit.prevent="submit">
        <BaseInput
          v-model="title"
          placeholder="下一件要练的事"
          aria-label="任务标题"
        />

        <div class="composer-row">
          <select v-model="category" class="field-select" aria-label="分类">
            <option>响应式</option>
            <option>组件</option>
            <option>组合式函数</option>
            <option>组件通信</option>
            <option>其他</option>
          </select>

          <select v-model="priority" class="field-select" aria-label="优先级">
            <option value="high">高优先</option>
            <option value="medium">中优先</option>
            <option value="low">低优先</option>
          </select>
        </div>

        <div class="composer-actions">
          <button class="button button-primary" type="submit">加入计划</button>
          <button class="button button-ghost" type="button" @click="reset">
            清空
          </button>
          <!-- 刻意演示 $parent：平时优先用 props/emit。 -->
          <button class="button-link" type="button" @click="useParent($parent)">
            用 $parent 聚焦搜索
          </button>
        </div>
      </form>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import BaseInput from './BaseInput.vue'

const emit = defineEmits(['create'])

const title = ref('')
const category = ref('响应式')
const priority = ref('medium')

function submit() {
  if (!title.value.trim()) return

  emit('create', {
    title: title.value,
    category: category.value,
    priority: priority.value
  })

  reset()
}

function reset() {
  title.value = ''
  category.value = '响应式'
  priority.value = 'medium'
}

function useParent(parent) {
  // 演示：从子组件直接调用父组件暴露的方法。
  // 这会让组件和父级耦合，真实项目优先使用 emit。
  parent.focusSearch?.()
}

// 父组件可以通过模板 ref 调用这个方法。
defineExpose({
  reset
})
</script>
