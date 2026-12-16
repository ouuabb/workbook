<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-1.7 · 自定义指令</p>
      <h1>自定义指令</h1>
    </header>
    <section class="panel">
      <!-- TODO 2：给输入框加上 v-focus="autoFocus" -->
      <p>
        <input v-if="showInput" v-model="text" placeholder="我会自动聚焦" @focus="focused = true" />
        <span v-else>输入框已销毁</span>
      </p>
      <p>已聚焦：{{ focused }} · autoFocus={{ autoFocus }} · text={{ text }}</p>
      <button @click="showInput = !showInput">{{ showInput ? '销毁输入框（v-if）' : '重建输入框（v-if）' }}</button>
      <button @click="autoFocus = !autoFocus">切换 autoFocus 开关</button>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return { autoFocus: true, text: '', focused: false, showInput: true }
  },
  directives: {
    // TODO 1：在这里局部注册 focus 指令（对象写法，钩子为 inserted / update）
    // 提示：钩子里的 this 不是组件实例，开关值从 binding.value 读取
  }
}
</script>
