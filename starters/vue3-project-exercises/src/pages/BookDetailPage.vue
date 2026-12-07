<script setup>
/**
 * TODO 阶段 07：补详情页。
 *
 * 需要：
 * - 用 toRef 监听 props.id。
 * - 用 watch 重新填表单。
 * - 用 reactive 保存草稿。
 * - 用 onBeforeRouteLeave 处理未保存离开。
 * - 用 defineExpose 暴露标题给 ParentProbe。
 */
import { computed, reactive, ref, toRef } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import AppPanel from '../components/AppPanel.vue'
import BaseInput from '../components/BaseInput.vue'
import ParentProbe from '../components/ParentProbe.vue'
import { useBooksStore } from '../stores/books.js'

const props = defineProps({
  id: { type: String, required: true },
})

const router = useRouter()
const booksStore = useBooksStore()
const idRef = toRef(props, 'id')
const book = computed(() => booksStore.findBook(idRef.value))
const dirty = ref(false)

const form = reactive({
  title: '',
  author: '',
  status: 'wish',
  rating: 0,
  tagsText: '',
})

function fillForm() {
  // TODO：从 book 填充 form，并清除 dirty。
}

function save() {
  // TODO：校验书名，调用 updateBook，清除 dirty。
}

function remove() {
  // TODO：确认、删除、返回书单。
  void router
}

onBeforeRouteLeave(() => {
  // TODO：dirty 时询问是否离开。
  return true
})
</script>

<template>
  <section v-if="!book" class="page">
    <h1>没有找到这本书</h1>
    <RouterLink class="btn" to="/books">返回书单</RouterLink>
  </section>

  <section v-else class="page">
    <div class="page-head">
      <div>
        <h1>{{ book.title }}</h1>
        <p class="muted">{{ book.author }} · 更新于 {{ book.updatedAt }}</p>
      </div>
      <RouterLink class="btn btn--small" to="/books">返回</RouterLink>
    </div>

    <ParentProbe />

    <AppPanel title="编辑">
      <form class="form" @submit.prevent="save">
        <BaseInput v-model="form.title" label="书名" @update:model-value="dirty = true" />
        <BaseInput v-model="form.author" label="作者" @update:model-value="dirty = true" />

        <label class="field">
          <span class="field__label">状态</span>
          <select v-model="form.status" class="field__input" @change="dirty = true">
            <option value="wish">想读</option>
            <option value="reading">在读</option>
            <option value="done">读完</option>
          </select>
        </label>

        <label class="field">
          <span class="field__label">评分：{{ form.rating }}</span>
          <input
            v-model.number="form.rating"
            class="field__input"
            type="range"
            min="0"
            max="5"
            @input="dirty = true"
          />
        </label>

        <BaseInput v-model="form.tagsText" label="标签" hint="多个标签用逗号分隔" />

        <div class="form__actions">
          <button class="btn btn--primary" type="submit">保存</button>
          <button class="btn btn--danger" type="button" @click="remove">删除</button>
        </div>
      </form>
    </AppPanel>
  </section>
</template>
