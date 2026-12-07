<template>
  <div class="options-child">
    <p>子组件读到的父组件计数：<strong>{{ parentCount }}</strong></p>
    <button ref="button" class="btn secondary" type="button" @click="notifyParent">
      通过 $parent 通知父组件
    </button>
    <p class="hint">{{ note }}</p>
  </div>
</template>

<script>
/**
 * 阶段 08-settings · 设置与状态持久化
 *
 * 本文件职责：Options API 子组件：自己的输入、自己的 $refs，以及 $parent 访问。
 * 本阶段目标：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。
 * 关键知识点：Options Store、$patch、$subscribe、插件、provide / inject、$refs / $parent
 * 阅读顺序：pinia.js → settings.js → SettingsView.vue → SettingsGeneralView.vue → OptionsApiLab.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。
 */

export default {
  name: 'OptionsApiChild',
  data() {
    return {
      note: '还没有和父组件通信。',
    }
  },
  computed: {
    // $parent 是组件实例的父级；它能读到父组件的公开状态。
    // 这是旧 API，容易和 DOM 层级混淆，别在新代码里依赖它。
    parentCount() {
      return this.$parent?.count ?? '—'
    },
  },
  methods: {
    focus() {
      this.$refs.button.focus()
      this.note = '父组件通过 $refs 调用了 focus()。'
    },
    notifyParent() {
      if (typeof this.$parent?.receive === 'function') {
        this.$parent.receive('子组件通过 $parent 调用了父组件方法。')
      }
    },
  },
}
</script>
