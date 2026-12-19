# 验收单：switch-usage

- 练习：`javascript/stages/01-basics/01-switch-usage`
- 知识卡：JAVASCRIPT-1.1.1 switch 的使用
- 验收版本：1

## 必过项

- [B1] 页面月份下拉选择 3、4、5 时显示“春季”；选择 6、7、8 时显示“夏季”；选择 9、10、11 时显示“秋季”；选择 12、1、2 时显示“冬季”。
- [B2] `getSeason` 对 `0`、`13`、`-1`、`'3'`、`''`、`null`、`undefined`、`NaN` 等未列举输入返回“未知月份”。
- [C1] 只在 `src/season.js` 的 `getSeason(month)` 内补全：使用一个 `switch (month)` 按月份分派，相同季节的月份用相邻 `case` 共用返回，`default` 返回“未知月份”；不使用 `if...else`、对象映射或数组查表，不修改 `src/main.js`、`index.html`、`src/style.css`、README 或知识索引，不引入额外依赖。

## 理解题

- [U1] `switch` 使用哪种相等比较？`case 3` 会匹配 `getSeason('3')` 吗？
  - 关键点：严格相等；不做类型转换；字符串和数字类型不同，不匹配。
- [U2] 多个 `case` 共用同一段代码时，为什么可以省略 `break`？`return` 在这里起什么作用？
  - 关键点：多个相邻的 `case` 标签共同指向同一段代码；省略 `break` 时会继续向下执行，因此要共用代码时把标签叠在一起；`return` 结束函数并把结果交回调用方。
- [U3] `break`、`continue`、`return`、`throw` 分别结束什么？循环里的 `switch` 使用 `continue` 时会怎样？
  - 关键点：`break` 结束最近的循环或 `switch`；`continue` 结束循环的当前一轮；`return` 结束当前函数；`throw` 抛出异常交给 `catch` 或调用方；`continue` 只能出现在循环体内，会从循环内的 `switch` 跳出并进入下一轮循环。

## 不检查

- 页面布局、配色、字体、下拉框样式、额外提示文案和装饰。
- 是否添加注释、调试日志，以及构建时的依赖提醒。
