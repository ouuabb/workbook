# 验收单：v3-ref-value

- 练习：`vue3-core/stages/02-reactivity/09-v3-ref-value`
- 知识卡：VUE3-2.1.2 ref 的 .value 规则
- 验收版本：1

## 必过项

- [B1] 页面初始 `draftName` 显示 `（空）`。
- [B2] 点击“改成‘新名称’”后显示 `新名称`，点击“清空”后重新显示 `（空）`。
- [C1] 在 `rename` 和 `clear` 中分别通过 `draftName.value = '新名称'` 与 `draftName.value = ''` 修改值，保持 `draftName` 仍是 `ref('')` 容器，不替换成普通字符串变量，不改模板。

## 理解题

- [U1] 为什么脚本里读和写 `ref` 都必须写 `.value`？
  - 关键点：`ref` 返回包装对象，实际值存放在 `.value` 上；读取和写入经过 `.value` 的 getter/setter 才会触发依赖追踪和更新。
- [U2] 如果把 `draftName` 改成普通字符串变量，再在函数里重新赋值会怎样？
  - 关键点：普通变量不是响应式，模板绑定不会随赋值更新，丢失 ref 身份。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的输入框、持久化或其他状态逻辑。
