# ref 的 .value 规则

对应线上知识卡：[VUE3-2.1.2 ref 的 .value 规则](https://cordis.234.wiki/cards/764c8dae-95aa-4a5c-bfed-123bbc8c8bf3)

## 目标

在脚本里读写和清空 ref 时始终走 `.value`，保持 ref 的对象身份。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-ref-value
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `rename`：用 `draftName.value = '新名称'` 修改值。
2. 实现 `clear`：用 `draftName.value = ''` 清空。
3. 保持 `draftName` 本身仍是 ref，不要替换成普通字符串变量。

## 自检

- 初始显示 `draftName：（空）`。
- 点击“改成‘新名称’”后显示 `新名称`，点击“清空”后重新显示 `（空）`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么脚本里读和写 `ref` 都必须写 `.value`？
- [U2] 如果把 `draftName` 改成普通字符串变量，再在函数里重新赋值会怎样？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
