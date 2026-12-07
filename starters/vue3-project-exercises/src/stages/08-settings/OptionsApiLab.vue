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
 * 阶段 08-settings · 设置与状态持久化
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
</script>
