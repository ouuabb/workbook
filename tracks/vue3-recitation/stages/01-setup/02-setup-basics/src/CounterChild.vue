<script>
import { onMounted, ref } from 'vue'

export default {
  name: 'SetupCounterChild',
  props: {
    start: { type: Number, required: true },
  },
  emits: ['change'],
  setup(props, context) {
    // TODO 1：用 ref(props.start) 创建 count
    // TODO 2：把 setup 里的 this 转成字符串记录到 thisValue，观察并解释它的值
    // TODO 3：实现 increment：count.value 加 1，并调用 context.emit('change', count.value)
    // TODO 4：返回 count、thisValue、increment、fromAttrs、hasSlot、mountedText
    // TODO 5：从 context.attrs 读取父组件传入的 data-from-parent，保存到 fromAttrs
    // TODO 6：用 context.slots 判断父组件是否传入了默认插槽，保存到 hasSlot
    // TODO 7：用 onMounted 在组件挂载后把 mountedText 改成“已完成挂载”
    // TODO 8：用 context.expose 只暴露 increment，收窄父组件通过模板 ref 可见的成员，供父组件调用
    const count = '待实现'
    const thisValue = '待实现'
    const fromAttrs = '待实现'
    const hasSlot = false
    const mountedText = ref('等待挂载')
    function increment() {}
    return { count, thisValue, increment, fromAttrs, hasSlot, mountedText }
  },
}
</script>

<template>
  <div class="counter">
    <p class="value">子组件 count：<strong>{{ count }}</strong></p>
    <p class="value">setup 里的 this：<strong>{{ thisValue }}</strong></p>
    <p class="value">attrs 透传属性：<strong>{{ fromAttrs }}</strong></p>
    <p class="value">slots 默认插槽：<strong>{{ hasSlot ? '已收到默认插槽' : '没有默认插槽' }}</strong></p>
    <p class="value">生命周期：<strong>{{ mountedText }}</strong></p>
    <p class="value">父组件插槽内容：<slot /></p>
    <button type="button" @click="increment">子组件 count +1</button>
  </div>
</template>
