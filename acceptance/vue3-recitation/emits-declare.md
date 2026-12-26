# 验收单：emits-declare

- 练习：`vue3-recitation/stages/07-components/15-emits-declare`
- 知识卡：VUE3R-7.2 emits
- 验收版本：1

## 必过项

- [B1] `EmitChild.vue` 用对象写法声明 `save` 校验函数（非空字符串）和 `cancel: null`，并从 `defineEmits` 取得 `emit`；使用 `useAttrs` 取得 `attrs`，未声明的 `@ping` 与 `data-from-parent` 都从 `attrs` 读取。
- [B2] 点击“取消”后父组件 cancel 次数加 1。
- [B3] 空字符串点击“保存”时控制台出现 validator 警告，但事件仍然发出并到达父组件：save 事件原文显示 `""`、已保存不新增、已忽略空保存次数加 1；连续空保存两次后 save 事件原文显示 `"" / ""`，已忽略空保存次数为 2。输入非空文本后 save 事件原文新增带引号的对应文本，已保存新增该文本，说明父组件用了显式的业务判断忽略空值，而不是依赖 validator 拦截。
- [B4] 父级传入的 `data-from-parent` 显示“父级透传”，未声明的 `@ping` 通过 `useAttrs` 取到 `onPing` 并显示“已收集”；页面有静态提示说明 ping 未声明、仅用于观察 `attrs.onPing`，子组件不会触发 ping，且页面不显示 ping 日志区。
- [C1] 只修改 `src/EmitChild.vue` 中 `TODO` 标记的代码范围（TODO 1–3）；保留父组件 `src/App.vue` 的 `@ping` 监听、模板和入口，不引入额外依赖。

## 理解题

- [U1] defineEmits 和 Options API 的 `emits` 选项各可以怎么写？事件名数组、对象校验和 TypeScript 类型写法分别适合什么场景？
  - 关键点：script setup 顶层用 defineEmits 并返回 emit 函数，Options API 用 emits 选项，两者都声明事件名并把对应监听器从 $attrs 排除；defineEmits 的运行时声明可写事件名数组或带校验函数的对象，也可以写 TypeScript 类型泛型签名，运行时声明与类型声明二选一，共三种写法；Options API 的 emits 选项同样可写事件名数组或带校验函数的对象；类型写法只做编译期检查，对象写法 validator 做运行时校验，无校验的事件可写 null。
- [U2] 校验函数返回 false 会阻止事件发出吗？在什么环境执行？空字符串校验失败后父组件实际收到了什么？
  - 关键点：不会阻止，只在开发环境执行，返回 false 只产生警告；空字符串仍会 emit 并被父组件收到，父组件要自己判断是否保存。
- [U3] 子组件没有声明某个事件，父组件却用 @ 监听了，监听器去了哪里？
  - 关键点：已声明的事件由组件消费；未声明的事件监听落入 $attrs。
- [U4] 为什么父组件不能依赖 validator 拦截空值，而要写显式的业务判断？
  - 关键点：validator 只在开发环境执行且返回 false 只警告，不会阻止 emit，也不应作为安全或业务校验；父组件要在事件处理函数中显式判断空值并决定忽略或保存。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
