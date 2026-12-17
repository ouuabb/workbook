# defineProps 的运行时声明

对应线上知识卡：[VUE3-7.1.2 defineProps 的运行时声明](https://cordis.234.wiki/cards/8d1f4d01-a733-4254-a0c8-71b6a2695103)

## 目标

用对象写法声明 props 的类型、必填、默认值和 validator，并观察开发环境对非法值的警告。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-define-props-runtime
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `InfoPanel.vue` 中用对象写法补全 `defineProps`：
2. `title`：required 的 String；`tone`：默认 `'default'`，validator 只允许 `['default', 'accent']`；`rows`：默认工厂函数 `() => []`。
3. 点击父组件的切换按钮，把 `tone` 从 `default` 改为非法值 `danger`，再改回来。
4. 打开浏览器控制台，观察传入非法 `tone` 时的开发环境警告。

## 自检

- `tone` 为合法值时，子组件显示 accent/default，且控制台没有 props 校验警告。
- `tone` 为 `danger` 时，页面仍能渲染，但控制台出现 validator 警告。
- 不传 `rows` 时，子组件显示空列表而不是报错。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `rows` 的默认值必须写成工厂函数 `() => []`，而不能直接写 `[]`？
- [U2] `tone` 传入 `danger` 时 validator 返回 false，为什么页面仍能渲染且不中断？

## 你可以先看

- `src/components/InfoPanel.vue` 的 `TODO`。
- `src/App.vue` 中 `tone` 的切换按钮与传给子组件的三个属性。
