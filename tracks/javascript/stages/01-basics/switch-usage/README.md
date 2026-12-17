# switch 的使用

对应线上知识卡：[JAVASCRIPT-1.1.1 switch 的使用](https://cordis.234.wiki/cards/15254b0f-094d-41e2-b6b6-1963d3209252)

## 本练习练什么

在 JavaScript 中用 `switch` 把月份映射到季节，观察严格相等、`default`、多个 `case` 共用分支，以及 `break`、`continue`、`return` 的流向。

## 涉及文件

- src/season.js（TODO）
- src/main.js（页面调用）
- index.html
- src/style.css

## 怎么运行

在仓库根目录执行：

    npm install --prefix tracks/javascript
    npm run ex -- javascript switch-usage

## TODO 位置

- src/season.js：在 `getSeason(month)` 中用一个 `switch (month)` 完成分派。3、4、5 返回 `春季`，6、7、8 返回 `夏季`，9、10、11 返回 `秋季`，12、1、2 返回 `冬季`；其他输入返回 `未知月份`。

## 完成标准（可观察结果）

- 页面下拉框选择 3、4、5 时显示“春季”；6、7、8 显示“夏季”；9、10、11 显示“秋季”；12、1、2 显示“冬季”。
- 字符串 `'3'`、`0`、`13`、`-1`、`null`、`undefined`、`NaN` 等未列举输入返回 `未知月份`。
- 只用一个 `switch` 完成分派，多个月份共用同一季节分支；不使用 `if...else`、对象映射或数组查表。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `switch` 使用哪种相等比较？`case 3` 会匹配 `getSeason('3')` 吗？
- [U2] 多个 `case` 共用同一段代码时，为什么可以省略 `break`？`return` 在这里起什么作用？
- [U3] `break`、`continue`、`return`、`throw` 分别结束什么？循环里的 `switch` 使用 `continue` 时会怎样？

## 自检

在页面验证 12 个月份，并检查未列举输入的分支；完成后在仓库根目录运行：

```bash
npm run verify
```
