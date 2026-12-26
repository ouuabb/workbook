<script setup>
import { ref } from 'vue'

// TODO 1：用 defineModel() 声明默认 v-model，替换占位的 title
const title = ref('待实现')

// TODO 2：用 defineModel 声明名为 label 的具名模型，并解构出模型值和修饰符；
//   第二个参数传选项对象：type 为 String、default 为空字符串，并提供 get 和 set；
//   get 和 set 都要读取修饰符的 upper：为 true 时转大写，否则原样返回
const label = ref('待实现')

// TODO 3：实现 onLabelInput，把 event.target.value 写入 label
function onLabelInput(event) {
  // 待实现
}

// TODO 4：在顶层加 defineOptions({ inheritAttrs: false })
// 这样可以关闭父级属性的自动落点，再在根元素手动 v-bind="$attrs"

// TODO 5：从 vue 导入 useAttrs，并用 const attrs = useAttrs() 替换下面的占位对象
const attrs = {}
</script>

<template>
  <!-- TODO 6：在这个根 div 上加上 v-bind="$attrs"，手动把父级传入的属性绑定到根元素 -->
  <div class="counter">
    <p class="value">
      <label for="title-input">默认 v-model title：</label><input id="title-input" v-model="title" />
    </p>
    <p class="value">
      <label for="label-input">具名 v-model:label：</label>
      <input id="label-input" :value="label" @input="onLabelInput" />
    </p>
    <p class="value">attrs 里的 data-note：<strong>{{ attrs['data-note'] }}</strong></p>
    <p class="value">attrs 里的 class：<strong>{{ attrs.class }}</strong></p>
  </div>
</template>
