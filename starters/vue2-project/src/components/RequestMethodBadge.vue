<template>
  <span class="method-badge" :class="`method-${normalizedMethod}`">
  <!-- 纯展示标签：方法名大写显示，颜色由 method-XXX 类决定。 -->
{{ normalizedMethod }}</span>
</template>

<script>
/*
 * 本文件教什么：
 *   极简展示组件：单个 prop + 计算属性 + 类名映射；顺便说明“枚举值”在 Vue 2 里如何约束。
 * API / 语法最小用法：
 *   <RequestMethodBadge method="POST" />
 * 在数据流里起什么作用：
 *   请求对象里的 method 是小写/大写都可能出现（历史记录来自网络、集合来自表单），
 *   本组件统一转成大写并生成对应颜色类，视图层不必重复写 toUpperCase。
 * 常见错误：
 *   1. 在模板里写 :class="'method-' + method"：大小写不一致时类名匹配不上，徽章变灰；
 *   2. 把 method 当自由文本：拼错 'GTE' 也能渲染，但颜色不对——validator 可在开发期提醒；
 *   3. 组件名与 HTML 标签冲突：单文件组件名用 PascalCase，模板里可用 kebab-case。
 * 相关文件：
 *   src/views/CollectionDetailView.vue、src/views/HistoryView.vue。
 * 阅读顺序：
 *   src/components/KeyValueEditor.vue → 本文件 → src/components/ResponsePanel.vue。
 */

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

export default {
  name: 'RequestMethodBadge',

  props: {
    method: {
      type: String,
      required: true,
      // validator 只做开发期提示：历史数据里可能出现奇怪的方法，这里不阻断渲染。
      validator: (value) => METHODS.includes(String(value).toUpperCase())
    }
  },

  computed: {
    normalizedMethod() {
      const value = String(this.method || 'GET').toUpperCase()
      // 未知方法统一显示 GET 色系，避免 class 不存在时完全没有样式。
      return METHODS.includes(value) ? value : 'GET'
    }
  }
}
/*

 * ── 阅读复盘：方法徽章 ─────────────────────────────────────
 * 一个 20 行的展示组件，用来示范“props 校验 + 派生 class + 兜底”。
 *
 * 【1】method 的归一化
 * 传入的 method 统一 toUpperCase；模板与 class 都用大写，
 * 避免 get/post 两种写法产生两套样式。
 *
 * 【2】validator
 * 只允许标准方法；未知方法在开发期警告，但仍会渲染（生产不崩）。
 * 校验是开发期工具，不是运行时安全边界。
 *
 * 【3】class 的派生
 * :class="'method-' + method"；CSS 里只定义常见方法，
 * 未知方法回落到 .method-badge 的默认灰。不要为每个方法写 v-if。
 *
 * 【4】颜色不是唯一信息
 * 徽章始终显示方法文本；颜色只是辅助，色盲用户仍能识别。
 *
 * 【5】常见错误：把 method 当可选
 * 必填；缺失时显示“?”比显示 undefined 更友好。本组件 required: true，
 * 由调用方保证。
 *
 * 【6】测试建议
 * 1）传 get 应渲染 GET；
 * 2）未知方法应有默认样式；
 * 3）窄屏下徽章不应换行。

 */
</script>
