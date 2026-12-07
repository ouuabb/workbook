<script setup>
/**
 * 书目详情与编辑。
 *
 * 知识点：
 * - toRef 把 props.id 变成可监听的 ref。
 * - reactive 保存表单草稿。
 * - watch 监听 id 变化，重新填充表单。
 * - onBeforeRouteLeave 在未保存时阻止离开。
 * - defineExpose 把标题暴露给 ParentProbe。
 */
import { computed, reactive, ref, toRef, watch } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import AppPanel from '../components/AppPanel.vue'
import BaseInput from '../components/BaseInput.vue'
import ParentProbe from '../components/ParentProbe.vue'
import { useToast } from '../composables/useToast.js'
import { useBooksStore } from '../stores/books.js'

const props = defineProps({
  id: { type: String, required: true },
})

const router = useRouter()
const booksStore = useBooksStore()
const { notify } = useToast()

const idRef = toRef(props, 'id')
const book = computed(() => booksStore.findBook(idRef.value))
const pageTitle = computed(() => book.value?.title || '书目详情')
const dirty = ref(false)

const form = reactive({
  title: '',
  author: '',
  status: 'wish',
  rating: 0,
  tagsText: '',
})

function fillForm(current) {
  form.title = current?.title || ''
  form.author = current?.author || ''
  form.status = current?.status || 'wish'
  form.rating = current?.rating || 0
  form.tagsText = current?.tags?.join('，') || ''
  dirty.value = false
}

watch(
  idRef,
  () => fillForm(book.value),
  { immediate: true },
)

// 用户修改任意字段后标记为脏，离开时提示。
function touch() {
  dirty.value = true
}

function save() {
  if (!form.title.trim()) {
    notify('书名不能为空')
    return
  }

  booksStore.updateBook(props.id, {
    title: form.title.trim(),
    author: form.author.trim() || '未署名',
    status: form.status,
    rating: Number(form.rating) || 0,
    tags: form.tagsText
      .split(/[，,]/)
      .map((tag) => tag.trim())
      .filter(Boolean),
  })

  dirty.value = false
  notify('已保存')
}

function remove() {
  if (!window.confirm('删除这本书？')) return
  booksStore.removeBook(props.id)
  dirty.value = false
  router.push({ name: 'books' })
}

onBeforeRouteLeave(() => {
  if (!dirty.value) return true
  return window.confirm('有未保存的修改，确定离开？')
})

defineExpose({ pageTitle })
</script>

<template>
  <section v-if="!book" class="page">
    <h1>没有找到这本书</h1>
    <p class="muted">它可能已经被删除。</p>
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

    <AppPanel title="编辑" note="修改后点击保存；离开页面时会检查未保存状态。">
      <form class="form" @submit.prevent="save">
        <BaseInput v-model="form.title" label="书名" @update:model-value="touch" />
        <BaseInput v-model="form.author" label="作者" @update:model-value="touch" />

        <label class="field">
          <span class="field__label">状态</span>
          <select v-model="form.status" class="field__input" @change="touch">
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
            step="1"
            @input="touch"
          />
        </label>

        <BaseInput
          v-model="form.tagsText"
          label="标签"
          hint="多个标签用逗号分隔"
          @update:model-value="touch"
        />

        <div class="form__actions">
          <button class="btn btn--primary" type="submit">保存</button>
          <button class="btn btn--danger" type="button" @click="remove">删除</button>
        </div>
      </form>
    </AppPanel>
  </section>
</template>
