<script setup>
/**
 * TODO 阶段 05：补完 props、emits 和插槽。
 *
 * 现在只有静态展示和按钮。
 * 需要让按钮通过 emit 通知父页面，并补 meta/actions 插槽。
 */
defineProps({
  book: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['edit', 'remove', 'toggle'])
void emit

const statusText = {
  wish: '想读',
  reading: '在读',
  done: '读完',
}
</script>

<template>
  <article class="book">
    <header class="book__head">
      <h3>{{ book.title }}</h3>
      <span class="tag">{{ statusText[book.status] }}</span>
    </header>

    <p class="muted">{{ book.author }} · {{ book.owner }}</p>

    <div class="book__meta">
      <span>{{ '★'.repeat(book.rating) || '未评分' }}</span>
      <span>{{ book.tags.join(' / ') }}</span>
    </div>

    <footer class="book__actions">
      <button class="btn btn--small" @click="emit('toggle', book.id)">切换状态</button>
      <button class="btn btn--small" @click="emit('edit', book.id)">详情</button>
      <button class="btn btn--small btn--danger" @click="emit('remove', book.id)">删除</button>
    </footer>
  </article>
</template>
