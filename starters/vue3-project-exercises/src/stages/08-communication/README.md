# 阶段 8 · 跨组件通信

这一阶段把新增、通知、表单和主题串起来，重点是“选对通信方式”。

## 文件

- `src/stages/08-communication/BaseInput.vue`：`v-model` + `$attrs` 透传。
- `src/stages/08-communication/TaskComposer.vue`：表单、`$parent`、`defineExpose`。
- `src/stages/08-communication/useToast.js`：mitt 事件。
- `src/stages/08-communication/ToastStack.vue`：订阅、渲染、清理。
- `src/shared/utils/emitter.js`：mitt 实例。

## 重点

- `v-model` 是 `modelValue` prop + `update:modelValue` 事件的语法糖。
- `$attrs` 把未声明的属性透传给内部元素。
- `$parent` 是演示用的非常规通信；真实项目优先 emit / provide。
- mitt 适合没有直接父子关系的通知。

## 任务

1. 用 mitt 增加 `task-removed` 通知，并在统计卡上闪一下。
2. 给 `BaseInput` 增加 `type` 和 `maxlength` 透传测试。
3. 把 `TaskComposer` 的 `$parent` 调用改成 emit，并说明原因。
4. 把主题从 `provide/inject` 改成逐层 props，比较改动量。
5. 卸载再挂载 `ToastStack`，确认 mitt 监听已解绑。

## 完成标志

所有通信方式都能指出“为什么不选另一种”；组件卸载后没有残留监听。

## 对应知识点

`mitt`、`v-model`、`$attrs`、`$refs`、`$parent`、`provide/inject`。
