# 验收单：vue2-change-detection

- 练习：`vue2-core/stages/02-reactivity/10-vue2-change-detection`
- 知识卡：VUE2-2.3 数组与对象的变更检测
- 验收版本：1

## 必过项

- [B1] 初始列表为“请求一”“请求二”两项；点击某一行的“删除”后该行从列表消失，剩余项序号重新连续编号。
- [B2] 点击某行“标记已激活”后，该行按钮变为“已激活”，页面“激活列表”出现对应 `id`；点击“清空激活”后激活列表变回“（无）”，按钮恢复为“标记已激活”。
- [B3] 点击“追加一项”后列表增加“新请求”一项，序号连续（如 1. 请求一、2. 请求二、3. 新请求）。

- [C1] 在 `src/App.vue` 中 `removeById` 用 `findIndex` + `splice` 删除，`setActive` 用 `this.$set(this.activeById, id, true)`，`clearActive` 用 `this.$delete` 清空 `activeById`（或整体替换为空对象），`appendItem` 用 `this.items.push({ id: 'r3', label: '新请求' })`；不改 `data` 初始结构，不引入额外依赖。

## 理解题

- [U1] 为什么 `this.items.splice(index, 1)` 能触发页面更新，而 `this.items[0] = ...` 不会？
  - 关键点：Vue 2 重写了数组的变更方法（`push`、`pop`、`shift`、`unshift`、`splice`、`sort`、`reverse`），调用这些方法会通知依赖更新；数组下标没有被 `Object.defineProperty` 拦截，直接按索引赋值不会触发更新，需要用 `$set` 或整体替换。
- [U2] 为什么 `setActive` 给 `activeById` 新增键必须用 `this.$set`？`activeIds` 会因此发生什么？
  - 关键点：向响应式对象新增属性不是响应式的，普通的 `activeById[id] = true` 不会让依赖它的计算属性重新求值；`this.$set` 把新键定义为响应式属性并通知依赖，`activeIds` 这个 `computed` 因此重新计算，页面激活列表更新。
- [U3] `clearActive` 用 `this.$delete` 逐个删除与整体替换为空对象各有什么效果？
  - 关键点：`$delete` 逐个删除键并通知更新，`activeIds` 随之缩短直至为空；整体替换 `this.activeById = {}` 用新对象引用触发更新，同样能清空列表；本练习要求用 `$delete` 逐个清空或整体替换，两者都应让页面回到“（无）”。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的其他数组方法演示、性能对比、源码实现或额外依赖。
