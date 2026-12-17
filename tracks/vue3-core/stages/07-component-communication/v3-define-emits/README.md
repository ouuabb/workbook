# defineEmits 的写法

对应线上知识卡：[VUE3-7.2.2 defineEmits 的写法](https://cordis.234.wiki/cards/437d1690-d0e0-400d-af76-618bbe95a0c6)

## 目标

用对象写法声明带载荷校验的事件，区分有载荷的 submit 和无载荷的 cancel，并观察开发期警告。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-define-emits
```

只想换端口时加 `--port 5174`。

## 任务

1. 把 `FormPanel.vue` 中的 `defineEmits([])` 改成对象写法：`submit` 的校验函数检查 `payload.email` 是否为非空字符串；`cancel: null`。
2. 确认“提交”按钮 emit `submit` 并在载荷里带上当前 email，“取消”按钮 emit `cancel`。
3. 点击“提交非法 email”（空字符串），观察控制台警告；再输入合法 email 提交，确认父组件收到载荷。

## 自检

- 输入合法 email 点击提交，父组件显示提交的邮箱。
- 点击非法 email 按钮时，控制台出现 validator 警告，事件仍然发出。
- 点击取消，父组件状态变为“已取消”。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么点击“提交非法 email”时控制台有 validator 警告，但父组件仍然收到了 `submit` 事件？
- [U2] 带载荷的 `submit` 与无载荷的 `cancel` 在对象写法里分别怎么写？

## 你可以先看

- `src/components/FormPanel.vue` 的 `TODO` 与三个按钮。
- 知识卡“最小示例”中对象写法的校验函数。
