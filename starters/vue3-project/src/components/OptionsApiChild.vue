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
