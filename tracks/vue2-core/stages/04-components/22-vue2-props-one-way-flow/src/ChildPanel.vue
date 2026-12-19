<script>
export default {
  name: 'ChildPanel',
  props: {
    title: { type: String, required: true },
    items: { type: Array, default: () => [] }
  },
  methods: {
    handleRemove(item) {
      // TODO：不要直接修改 items；通过事件把要删除的项交给父组件。
      // 在这里实现 this.$emit('remove', item.id)
    }
  }
}
</script>

<template>
  <div class="panel" style="margin-top: 16px">
    <h2>{{ title }}</h2>
    <ul>
      <li v-for="item in items" :key="item.id">
        {{ item.text }}
        <button style="margin-left: 8px" @click="handleRemove(item)">删除</button>
      </li>
    </ul>
    <p class="hint">{{ items.length }} 项 · 点击删除，观察子组件如何向父组件请求修改。</p>
  </div>
</template>
