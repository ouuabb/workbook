# 验收单：v3-ref-in-reactive

- 练习：`vue3-core/stages/02-reactivity/12-v3-ref-in-reactive`
- 知识卡：VUE3-2.1.5 ref 在 reactive 里自动解包
- 验收版本：2

## 必过项

- [B1] 初始显示：`state.seq` 为 0，外部 `seq` 的 `.value` 为 0，`snapshot` 为 0，`state.boxed[0].value` 为 0。
- [B2] 点“下一步”后 `state.seq` 和外部 `seq.value` 都为 1，`snapshot` 为 0。
- [B3] 再点“赋普通值 10”后 `state.seq` 和外部 `seq.value` 都为 10，`snapshot` 为 0。
- [B4] 再点“换成新 ref(20)”后 `state.seq` 为 20，外部 `seq.value` 为 10，`snapshot` 为 0。
- [B5] 点“数组 ref 加 1”后 `state.boxed[0].value` 为 1。
- [C1] `state` 的 `seq` 属性使用外部定义的 `seq` ref，`state` 的 `boxed` 属性使用 `[boxed]`；`snapshot` 由 setup 时 `const { seq: snapshot } = state` 得到；脚手架中的 `readSeqValue`、模板结构和初始 ref 定义保持不变。
- [C2] `next` 写 `state.seq += 1`；`setPlain` 写 `state.seq = 10`；`replaceRef` 写 `state.seq = ref(20)`；`bumpBoxed` 写 `state.boxed[0].value += 1`；不引入额外依赖。

## 理解题

- [U1] 为什么 `state.seq = 10` 后外部 `seq.value` 也变成 10，而 `state.seq = ref(20)` 后外部 `seq.value` 保持 10？
  - 关键点：给 reactive 对象的 ref 属性赋普通值时，setter 把普通值写进原 ref 的 `.value`；赋一个新 ref 时，属性改用新 ref，外部 `seq` 仍指向旧 ref。
- [U2] 为什么 `state.boxed[0] += 1` 不能正确更新，必须通过 `state.boxed[0].value`？
  - 关键点：数组元素不会被 reactive 自动解包，`state.boxed[0]` 仍是 ref 对象；直接运算发生在 ref 对象上，不能写回内部值。
- [U3] 为什么 `snapshot` 不会随着 `state.seq` 后续被替换而更新？
  - 关键点：解构时 `state.seq` 被 reactive 属性访问解包成当前值 0；`snapshot` 保存的是这个值，不是 ref，后续属性替换不会更新 `snapshot`。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的其他响应式 API、额外状态字段或额外依赖。
