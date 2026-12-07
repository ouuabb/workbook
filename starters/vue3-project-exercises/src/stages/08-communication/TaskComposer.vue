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

/**
 * 阶段 8 / 工作流：表单 → 事件 → 父组件更新
 *
 * 你要完成：
 * 1. 声明 create 事件。
 * 2. submit：标题为空时直接返回；否则 emit create，荷载为
 *    { title, category, priority }，然后重置表单。
 * 3. reset：清空 title，恢复默认分类和优先级。
 * 4. useParent：通过 $parent 调用父组件暴露的 focusSearch（仅演示，不推荐）。
 * 5. defineExpose({ reset })：让父组件通过模板 ref 清空表单。
 *
 * 验收：输入标题提交后，父组件列表新增；清空和跨组件聚焦按钮可用。
 * BaseInput 的 v-model 当前还没有接通，所以标题暂时无法输入。
 */
const emit = defineEmits([])

const title = ref('')
const category = ref('响应式')
const priority = ref('medium')

function submit() {
  // TODO：校验、emit create、reset。
}

function reset() {
  // TODO：恢复默认值。
}

function useParent(parent) {
  // TODO：调用 parent.focusSearch?.()。
}

// TODO：defineExpose({ reset })。
</script>
