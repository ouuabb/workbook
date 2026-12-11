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
/**
 * 阶段 08-pinia · Pinia 专项：Store、插件与持久化
 *
 * 本文件职责：Options API 对照：用 $refs 聚焦子组件，用 $parent 读取父页面状态。
 * 本阶段目标：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。
 * 关键知识点：Options Store、$patch、$subscribe、插件、provide / inject、$refs / $parent
 * 阅读顺序：pinia.js → settings.js → SettingsView.vue → SettingsGeneralView.vue → OptionsApiLab.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 * - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 * - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 *
 */

/*
 * 知识卡片（会重复出现）
 *
 * Options API 的 $refs 用来访问模板 ref，$parent 用来访问父组件实例。
 * 这两种写法现在不推荐作为首选，但读旧代码时必须认识。
 * 组合式 API 优先用模板 ref、emit、provide/inject 表达同样的关系。
 */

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

/*
 * 练习指导 · 阶段 08（Options API 对照，已完成，只读理解）
 *
 * 本文件练什么：读懂旧代码里两种“直接拿实例”的写法，知道新代码该用什么替代。
 *   输入：无 props；输出：聚焦子组件按钮、父计数 +1、显示子组件回调的消息。
 *
 * 两种旧写法：
 *   1. this.$refs.child：模板 ref 指向子组件实例，调用子组件 methods.focus()。
 *      新写法：模板 ref 仍然可用，但更推荐“子组件 emit 事件 / 父组件传 props”。
 *   2. this.$parent：子组件通过它直接调父组件 receive()，强耦合组件层级；
 *      新写法：子组件 emit('notify', text)，父组件用 @notify 接收。
 *
 * 验收：
 *   - 点“通过 $refs 聚焦子组件”，焦点落到子组件按钮，提示文案更新；
 *   - 点子组件按钮，父计数 +1，页面显示“子组件通过 $parent 调用了父组件方法。”；
 *   - 点“父计数 +1”，子组件里显示的数字同步变化（$parent 读的是活实例）。
 *
 * 常见错误：
 *   - 在 mounted 之前访问 this.$refs.child（还是 undefined）；
 *   - 子组件被包在 v-if / v-for 里，$parent 指向的层级和想象不一致；
 *   - 在新组件里继续用 $parent 传数据，组件一挪位置就坏。
 *
 * 参考版：starters/vue3-project/src/stages/08-pinia/OptionsApiLab.vue
 * 本文件已完整；阶段 08 不需要改它，只要能在口述时说出“为什么现在不推荐”。
 */
</script>
