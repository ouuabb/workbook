<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-8.5 · 过渡与动画</p>
      <h1>过渡与动画</h1>
      <p class="hint">
        给单个元素套 <code>&lt;transition name="fade"&gt;</code>，给列表套
        <code>&lt;transition-group name="list" tag="ul"&gt;</code>。
      </p>

      <button type="button" @click="show = !show">{{ show ? '隐藏' : '显示' }}</button>
      <!-- TODO 1：用 <transition name="fade"> 包裹下面的 v-if 元素 -->
      <p v-if="show" class="fade-box">我会淡入淡出</p>

      <div class="list-head">
        <button type="button" @click="addItem">添加一项</button>
        <button type="button" :disabled="!items.length" @click="removeItem">移除最后一项</button>
      </div>
      <!-- TODO 2：把下面的 v-for 列表改成 <transition-group name="list" tag="ul" class="item-list">...</transition-group>，保留稳定 :key -->
      <ul class="item-list">
        <li v-for="item in items" :key="item.id">{{ item.text }}</li>
      </ul>
    </section>
  </main>
</template>

<script>
export default {
  name: 'TransitionAnimationExercise',
  data() {
    return {
      show: true,
      nextId: 3,
      items: [
        { id: 1, text: '第一项' },
        { id: 2, text: '第二项' },
      ],
    }
  },
  methods: {
    addItem() {
      this.items.push({ id: this.nextId, text: `第 ${this.nextId} 项` })
      this.nextId += 1
    },
    removeItem() {
      this.items.pop()
    },
  },
}
</script>

<style scoped>
/* TODO 3：补全 fade 过渡类
.fade-enter-active,
.fade-leave-active { ... }
.fade-enter,
.fade-leave-to { ... }
*/

.fade-box {
  margin: 16px 0;
  padding: 12px 16px;
  background: #eef4ff;
  border-radius: 6px;
}

.list-head {
  display: flex;
  gap: 8px;
  margin: 16px 0 8px;
}

.item-list {
  margin: 0;
  padding-left: 20px;
}

/* TODO 4：补全 list 过渡类
.list-enter-active,
.list-leave-active,
.list-leave-active { ... }
.list-enter,
.list-leave-to { ... }
*/
</style>
