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
 * 阶段 08-pinia · Pinia 专项：Store、插件与持久化
 *
 * 本文件职责：Options API 子组件：自己的输入、自己的 $refs，以及 $parent 访问。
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

/*
 * 练习指导 · 阶段 08（Options API 子组件，已完成，只读理解）
 *
 * 本文件练什么：子组件自己的模板 ref、自己的 data，以及如何“向上够”父实例。
 *   输入：无 props（这是旧写法的缺点之一：依赖隐式层级）。
 *   输出：focus() 被父级调用时聚焦按钮；notifyParent() 调父级 receive()。
 *
 * 关键点：
 *   - 模板 ref="button" 指向真实 <button>，this.$refs.button 是 DOM 元素；
 *   - this.$parent 是“组件实例的父级”，不是 DOM 父节点；
 *   - computed parentCount 读父级 count，父级一变这里就重新求值。
 *
 * 验收：
 *   - 父级点“通过 $refs 聚焦”，控制台 document.activeElement 是子组件按钮；
 *   - 点子组件按钮，父级计数 +1；
 *   - 父级计数变化时，子组件显示的数字同步更新。
 *
 * 常见错误：
 *   - 把 $parent 当 DOM 用（它没有 querySelector）；
 *   - 父级没有 receive 方法时不加 typeof 判断，直接调用会抛错；
 *   - 用 this.$refs.button.focus 少写括号，什么也没发生。
 *
 * 参考版：starters/vue3-project/src/stages/08-pinia/OptionsApiChild.vue
 */
</script>
