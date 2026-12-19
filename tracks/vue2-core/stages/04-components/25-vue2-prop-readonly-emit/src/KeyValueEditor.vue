<script>
export default {
  name: 'KeyValueEditor',
  props: {
    value: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      localRows: { price: 0, stock: 0 }
    }
  },
  watch: {
    value: {
      // TODO：把新传入的 value 深拷贝到 localRows，并加上 immediate: true。
      handler() {}
    }
  },
  methods: {
    save() {
      // TODO：通过 input 事件回传 localRows 的副本，不要直接回传同一个对象引用。
    }
  }
}
</script>

<template>
  <div class="panel" style="margin-top: 16px">
    <div class="row">
      <label>价格：<input v-model.number="localRows.price" type="number" style="width: 90px" /></label>
      <label>库存：<input v-model.number="localRows.stock" type="number" style="width: 80px" /></label>
    </div>
    <button @click="save">保存并回传</button>
  </div>
</template>
