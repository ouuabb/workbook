<script setup>
/**
 * 书单卡片。
 *
 * 知识点：
 * - props 只读，子组件不直接修改 book。
 * - emits 把用户动作交给父组件。
 * - 具名插槽 meta/actions 允许父组件补充布局。
 * - 点击“详情”只发出事件，由父组件决定跳转。
 */
defineProps({
  book: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['edit', 'remove', 'toggle'])

const statusText = {
  wish: '想读',
  reading: '在读',
  done: '读完',
}

function statusLabel(status) {
  return statusText[status] || status
}
</script>

<template>
  <article class="book">
    <header class="book__head">
      <h3>{{ book.title }}</h3>
      <span class="tag">{{ statusLabel(book.status) }}</span>
    </header>

    <p class="muted">{{ book.author }} · {{ book.owner }}</p>

    <div class="book__meta">
      <span>{{ '★'.repeat(book.rating) || '未评分' }}</span>
      <slot name="meta" :book="book">
        <span>{{ book.tags.join(' / ') }}</span>
      </slot>
    </div>

    <footer class="book__actions">
      <button class="btn btn--small" @click="emit('toggle', book.id)">切换状态</button>
      <button class="btn btn--small" @click="emit('edit', book.id)">详情</button>
      <button class="btn btn--small btn--danger" @click="emit('remove', book.id)">删除</button>

      <slot name="actions" :book="book" />
    </footer>
  </article>
</template>
