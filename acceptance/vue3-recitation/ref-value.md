# 验收单：ref-value

- 练习：`vue3-recitation/stages/02-reactivity/04-ref-value`
- 知识卡：VUE3R-2.1 ref
- 验收版本：1

## 必过项

- [B1] 页面初始显示顶层 count 0、`state.count` 0、items 第一项 1、`nested.count.value` 100、`reactiveItems` 第一项 200、profile 与 rawProfile 都是小林、label.value 与 sample.label 都是“原值”、labelSnapshot 是“原值”、doubleCount 0、watch 执行次数 0。
- [B2] 点击“count +1”和“state.count +1”后对应数字分别增加 1；`doubleCount` 随 count 变为两倍，count 变化后 watch 执行次数加 1。
- [B3] 点击“数组第一项 +1”后 items 第一项显示从 1 变为 2。
- [B4] `incrementCount` 用 `count.value`，`incrementState` 用 `state.count`（reactive 属性上的 ref 自动解包），`incrementFirstItem` 用 `items[0].value`，`incrementNested` 用 `nested.count.value`，`incrementReactiveItem` 用 `reactiveItems[0].value`；模板中顶层 ref 和 reactive 属性上的 ref 直接读，普通数组、普通对象嵌套和 reactive 数组元素中的 ref 都写 `.value`。
- [B5] 点击“nested.count +1”后普通对象嵌套的 ref 从 100 变为 101 并更新显示。
- [B6] 点击“reactiveItems[0] +1”后 reactive 数组元素里的 ref 从 200 变为 201 并更新显示。
- [B7] `renameProfile` 修改 `profile.value.name`；点击“修改 profile.value.name”后 profile 与 `toRaw(profile.value)` 得到的 rawProfile 都显示小王，说明 `.value` 是共享底层数据的代理对象，toRaw 返回原始对象。
- [B8] `replaceProfile` 用 `profile.value = { name: '小王' }` 整体替换对象；点击“整体替换 profile.value”后 profile 显示小王并触发页面更新，rawProfile 仍是替换前捕获的旧对象（首次加载时为小林）。
- [B9] `mutateRawProfile` 直接修改 `rawProfile.name` 为“小李”；页面首次加载后点击“直接修改 rawProfile.name”，页面不会立即显示“小李”；再点击“other +1（不改 count）”触发重新渲染后，profile 与 rawProfile 才都显示“小李”，说明直接修改 toRaw 返回的原对象不会触发更新。
- [B10] `changeSampleLabel` 修改 `sample.label`；点击“修改 sample.label”后 sample.label 与 label.value 都变为“新值”，解构快照 labelSnapshot 保持“原值”。
- [B11] `bumpOther` 让 other 加 1；other 变化引起页面更新，但 count 的 watch 不重跑，watch 执行次数保持不变。
- [C1] 只修改 `src/App.vue` 的 `TODO 1`～`TODO 10` 对应函数；保留模板和入口，不改样式，不引入额外依赖。

## 理解题

- [U1] 为什么脚本里必须写 count.value，而模板顶层可以直接写 count？
  - 关键点：ref 返回带 .value 的对象，脚本读写 ref 一律用 .value；模板只解包顶层 ref。
- [U2] 为什么 reactive 对象属性上的 ref 会自动解包，而普通数组、普通对象嵌套或 reactive 数组元素里的 ref 仍要写 .value？
  - 关键点：reactive 对象属性上的 ref 会自动解包；模板只解包顶层绑定，数组、普通对象嵌套和 reactive 数组元素里的 ref 仍要写 .value。
- [U3] ref 为什么适合基本类型？保存对象时 .value 里实际是什么？
  - 关键点：基本类型没有可监听读写的属性，ref 用对象 .value 的 getter/setter 接管读写；保存对象时 .value 是经过 reactive 处理的代理对象，与原对象共享底层数据。
- [U4] 用 ref 保存对象时，.value 与原对象是什么关系？toRaw 返回什么，修改 .value 中的属性或整体替换 .value 分别会怎样？直接修改原对象为什么不会触发更新，之后又怎样显示新值？
  - 关键点：.value 是 reactive 代理对象，不复制原对象，二者共享底层数据；toRaw 返回原始对象，修改 .value 中的属性时原对象同步变化，整体替换 .value 会触发更新并让 .value 指向新对象；直接修改原对象不会触发依赖更新，页面在 other 等响应式数据变化引起重新渲染后才显示原对象的新值。
- [U5] 在 `sample = reactive({ label })` 中，为什么修改 sample.label 后 label.value 会同步变化，而解构得到的 labelSnapshot 保持原值？原 ref 变量在脚本里仍要怎么读写？
  - 关键点：reactive 对象属性上的 ref 会自动解包，读写 sample.label 实际读写的是 label 这个 ref 的 .value，所以修改 sample.label 后 label.value 同步变化；解构读取属性时只拿到当前值快照，得到的普通变量与原 ref 失去关联；原 ref 变量在脚本里仍要用 .value 读写。
- [U6] ref 的依赖在什么时候收集？为什么在普通事件回调里读取 ref 不会让回调在未来自动重跑？
  - 关键点：在模板渲染、computed、watch 的 getter、watchEffect 的 getter 中读取 .value 才收集依赖；普通事件回调里的读取发生在依赖收集之外，响应式系统不会登记该回调。
- [U7] 触发 ref 更新后 DOM 会立刻变化吗？computed 和 watch 为什么会在依赖变化后重新执行？
  - 关键点：写入 .value 是通知并调度更新，DOM 随后更新，不是同步改 DOM；computed、watch、watchEffect 在读取时收集了依赖，依赖变化后会被通知重新执行。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
