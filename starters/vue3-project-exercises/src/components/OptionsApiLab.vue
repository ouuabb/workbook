<template>
  <section class="options-lab">
    <h3>Options API 对照（只读理解，不用于新代码）</h3>
    <p class="hint">
      这一小块保留 Options API，是为了看清 <code>$refs</code> 和 <code>$parent</code> 的旧写法。
      新组件优先使用模板 ref 和 props / emits。
    </p>
    <div class="actions" style="margin-top: 10px">
      <button class="btn secondary" type="button" @click="focusChild">
        通过 $refs 聚焦子组件
      </button>
      <button class="btn secondary" type="button" @click="count += 1">
        父计数 {{ count }}
      </button>
    </div>
    <p v-if="message" class="hint">{{ message }}</p>

    <OptionsApiChild ref="child" @notify="receive" />
  </section>
</template>

<script>
import OptionsApiChild from './OptionsApiChild.vue'

export default {
  name: 'OptionsApiLab',
  components: { OptionsApiChild },
  data() {
    return {
      count: 0,
      message: '',
    }
  },
  methods: {
    // 父组件通过 this.$refs 拿到子组件实例，再调用它暴露的方法。
    focusChild() {
      this.$refs.child.focus()
    },
    receive(text) {
      this.count += 1
      this.message = text
    },
  },
}
</script>
