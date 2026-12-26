# props

对应线上知识卡：[VUE3R-7.1 props](https://cordis.234.wiki/cards/31ed5884-d5ae-46e1-b07f-b982d431e371)

## 目标

用 props 单向数据流传值和函数 prop 通信，验证只读 props、validator、默认值（包括未传 tags 时触发的数组默认工厂）、null 与 Boolean、computed 派生、解构快照与 toRefs 的必要性，以及对象内部修改反模式。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-recitation
npm run ex -- vue3-recitation props-flow
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/ProfileCard.vue` 用 `defineProps` 声明：`name`（String，required，validator 要求长度至少 2）、`count`（Number，默认 1）、`tags`（Array，默认工厂函数返回 `['Vue']`）、`nickname`（String，默认 `'默认昵称'`）、`enabled`（Boolean，默认 `true`）、`multiWord`（String，默认 `'多词 prop 默认值'`）、`onProfileReady`（Function，默认 `null`）。父组件用 `multi-word-prop` 按 kebab-case 传入多词 prop，并通过 `:on-profile-ready` 传入函数 prop。
2. 把 `const name = '待实现'` 改成 `const { name } = props`，观察父组件改名后快照和 `props.name` 的差异。
3. 用 `computed` 派生 `tagSummary`，拼接 `props.tags` 显示标签。
4. 用 `toRefs(props)` 解构 `name` 为 `nameRef`，观察它和 `props.name` 一起变化、而解构快照 `name` 保持初始值。
5. 实现 `addTag`：直接调用 `props.tags.push('新标签')`。这是观察用的反模式，父组件标签会跟着变化，说明对象/数组内部字段可被修改并污染父级状态；真实业务应改用事件让父组件修改。
6. 实现 `requestAddTag`：调用 `emit('add-tag')`，由父组件修改自己的 `tags`，再把新值传回子组件。
7. 实现 `askRename`：调用 `emit('rename')`，由父组件修改自己的 `user.name`。
8. 实现 `notifyReady`：调用父组件传入的 `onProfileReady` 函数 prop，把子组件当前的 `props.name` 和 `props.tags` 作为参数传给父组件；父组件收到后显示在“函数 prop 收到子组件数据”一行。

## 自检

- 页面加载后子组件显示 `props.name` 小林、解构快照 小林、toRefs 小林、count 1、enabled true、nickname 显示“null（默认值未触发）”、multiWord 显示“来自父级的 kebab-case”、tags 只有 Vue；`函数 prop 收到子组件数据` 显示“暂无”。
- 点击“父组件改名”后 `props.name` 和 toRefs 变为小王，解构出的快照仍为小林。
- 点击“改成单字名（触发 validator 警告）”后 `props.name` 和 toRefs 变为王，快照保持小林，页面仍正常显示，控制台出现 validator 警告。
- 点击“直接 push 标签（反模式）”后子组件和父组件的标签都显示 Vue / 新标签，说明直接修改数组内部字段污染了父级。
- 点击“请求父级追加标签”后父组件日志出现收到 add-tag，子组件和父组件的标签都增加“事件标签”。
- 点击“请求改名”后父组件把名字改成“父组件已改名”，子组件的 `props.name` 和 toRefs 同步变化，快照保持小林。
- 点击子组件“通知父组件已就绪”后，父组件“函数 prop 收到子组件数据”显示子组件当前的 name 和 tags（初始为 小林（Vue）），日志出现“函数 prop 收到子组件数据”；先点击“父组件改名”再通知，应显示当前 `props.name` 小王而不是解构快照小林。
- 点击“显示不传 tags 的实例”后，页面出现第二个 ProfileCard，父级没有传 `tags`，它的 tags 显示 Vue（数组默认工厂被触发），count 显示 1、enabled 显示 true、nickname 显示“默认昵称”、multiWord 显示“多词 prop 默认值”；点击“隐藏不传 tags 的实例”后收起。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- 题目目录里的 `知识索引.md`，先背下本节的核心结论。
- `src/` 中的 `TODO` 注释和对应知识卡的正文。
