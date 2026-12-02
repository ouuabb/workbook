// 十七节教学课的单一数据源。
// 每节只讲一个知识点：课程视图、侧边栏、学习地图都从这里读取。
export const lessons = [
  {
    slug: 'template',
    chapter: '01',
    phase: '基础篇',
    day: 'Day 1',
    title: '模板插值：把数据安全地放进页面',
    point: '用双大括号输出文本、用 v-bind 绑定属性，并知道为什么不能把用户输入交给 v-html。',
    subtitle: '从 {{ }} 到 v-bind：先分清“文本”和“属性”两条输出通道',
    duration: '30 分钟',
    level: '基础',
    summary:
      '模板插值只负责把数据变成文本，属性绑定负责把数据交给 HTML 属性，两者职责不同。先把任务卡上的标题、说明和截止日安全地渲染出来，再谈指令与事件。',
    tags: ['模板插值', 'v-bind', 'v-html'],
    goals: [
      '用 {{ }} 输出文本，并对 null / undefined 做兜底',
      '用 v-bind 绑定 title、disabled 等属性，而不是手写 DOM'
    ],
    project: '最后的练习册里任务卡标题、说明与截止日文案，全部走插值和 v-bind 输出。',
    concepts: [
      {
        title: '插值只输出文本',
        body:
          '双大括号把表达式结果转成字符串写进文本节点，null 和 undefined 会渲染成空串，它不会解析 HTML。要输出标签只能用 v-html，而 v-html 会执行字符串里的 HTML，用户输入一律不能交给它。属性值则用 v-bind，简写为冒号。'
      }
    ],
    code: {
      label: 'TaskBrief.vue',
      lang: 'vue',
      source: `<template>
  <article class="task-brief">
    <h3 :title="task.title">{{ task.title }}</h3>
    <!-- 插值遇到空值只显示空白，兜底文案要自己写 -->
    <p>{{ task.description || '还没有补充说明' }}</p>
    <p class="due" :class="{ overdue: isOverdue }">{{ dueLabel }}</p>
    <!-- 只有可信的固定富文本才用 v-html，用户输入永远走插值 -->
    <p class="note" v-html="notice"></p>
    <button :disabled="!task.title">编辑</button>
  </article>
</template>

<script>
export default {
  name: 'TaskBrief',
  data() {
    return {
      task: {
        title: '整理模板语法笔记',
        description: '',
        due: '2026-12-05'
      },
      notice: '<strong>提示：</strong>插值不会解析 HTML。'
    }
  },
  computed: {
    dueLabel() {
      // 属性绑定不会替你兜底，拼接前先判断
      return '截止：' + (this.task.due || '未设置')
    },
    isOverdue() {
      return Boolean(this.task.due) && this.task.due < '2026-12-02'
    }
  }
}
</script>`
    },
    demo: 'template',
    practice: {
      title: '给任务卡补上文本兜底',
      brief:
        '修改 src/components/demos/TemplateLab.vue，让空说明、无截止日都不会在页面上露出空白或 undefined。',
      steps: [
        '在 任务卡 的说明段落上，用 {{ task.description || "还没有补充说明。" }} 替掉只输出 task.description 的写法。',
        '给标题的 router-link 增加 :title="task.title"，让浏览器原生悬停提示也拿到同一份数据。',
        '在 src/store/playground.js 里把任意一条种子的 description 改成空字符串，回到任务清单观察兜底文案。'
      ],
      checks: [
        '说明为空的任务卡显示“还没有补充说明。”，不再出现空白段落',
        '鼠标悬停在任务标题上时，浏览器原生提示显示完整标题',
        '任务清单页面上搜索不到 “undefined” 或 “null” 字样'
      ],
      answer:
        '模板只负责输出：<p>{{ task.description || "还没有补充说明。" }}</p>；属性用 :title="task.title"。不要在模板里写 if 语句，也不要为了兜底去改 store 的数据结构。'
    },
    pitfalls: [
      '在插值里写复杂表达式或副作用，模板会越来越难读；需要判断时抽成 computed。',
      '把用户输入交给 v-html：字符串里的标签和事件会被浏览器执行，形成 XSS。'
    ],
    interviews: [
      {
        q: '{{ }} 和 v-bind 有什么区别？',
        a: '插值把值写进文本节点，只输出字符串；v-bind 把值写进 HTML 属性或组件 prop，能传布尔、对象等非字符串值。'
      },
      {
        q: '为什么 v-html 有 XSS 风险？',
        a: 'v-html 把字符串当 HTML 解析，onerror、script 之类的内容可能执行；只用于可信的静态富文本，用户输入必须先转义或用文本插值。'
      }
    ]
  },
  {
    slug: 'directives',
    chapter: '02',
    phase: '基础篇',
    day: 'Day 1',
    title: '指令与事件：让模板响应用户操作',
    point: '用 v-on 绑定事件，并用 .prevent、.stop、.self、.once 控制事件传播与默认行为。',
    subtitle: '除了“听见事件”，还要决定它停在哪一层',
    duration: '35 分钟',
    level: '基础',
    summary:
      'v-on 负责监听，事件修饰符负责在方法执行前处理传播与默认行为。把这层边界写清楚，按钮、表单和弹窗才不会被误触与整页刷新拖进难查的 bug。',
    tags: ['v-on', '事件修饰符', '事件对象'],
    goals: [
      '用 v-on 简写绑定 click、submit 等事件并正确取到 $event',
      '用 .prevent / .stop / .self / .once 表达事件边界'
    ],
    project: '任务卡的“完成 / 编辑”按钮和新建任务表单，靠事件修饰符避免误触与整页刷新。',
    concepts: [
      {
        title: '修饰符是事件的边界声明',
        body:
          'v-on 负责监听，修饰符负责在事件到达方法前处理传播：.prevent 阻止默认行为，.stop 阻止冒泡，.self 只在事件源是元素自身时触发，.once 只执行一次。修饰符可以串联，顺序会影响结果；能用修饰符表达清楚，就不要在方法里手写 event 操作。'
      }
    ],
    code: {
      label: 'QuickActions.vue',
      lang: 'vue',
      source: `<template>
  <div class="quick-actions">
    <!-- 表单默认会刷新整页，.prevent 把提交交还给方法 -->
    <form @submit.prevent="save">
      <input v-model.trim="draft" placeholder="输入一条快捷记录" />
      <button type="submit">保存</button>
    </form>

    <!-- 点卡片内部按钮时不要触发外层的选中 -->
    <div class="card" @click="selectCard">
      <span>{{ draft || '未选择' }}</span>
      <button type="button" @click.stop="markDone">完成</button>
      <button type="button" @click.once="archive">归档一次</button>
    </div>

    <!-- .self：只有点遮罩本身才关闭，点内容不关闭 -->
    <div v-if="open" class="mask" @click.self="open = false">
      <div class="dialog">点击遮罩关闭</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'QuickActions',
  data() {
    return {
      draft: '',
      open: true
    }
  },
  methods: {
    save() {
      // 已经 prevent，默认的页面刷新不会发生
      console.log('保存：', this.draft)
    },
    selectCard() {
      console.log('选中卡片')
    },
    markDone() {
      // .stop 已阻止冒泡，这里不会再触发 selectCard
      console.log('标记完成')
    },
    archive() {
      console.log('归档只执行一次')
    }
  }
}
</script>`
    },
    demo: 'template',
    practice: {
      title: '给任务卡加上“选中但不误触”',
      brief:
        '在 src/components/demos/TemplateLab.vue 里加一个选中态，并用事件修饰符区分“点卡片”和“点按钮”。',
      steps: [
        '在 任务卡 的 data 里加 selected: false，给根 article 加 @click="selected = true" 与 :style 高亮。',
        '给“完成”和“编辑”两个按钮的 @click 追加 .stop，让点按钮不再触发卡片选中。',
        '在任务清单里连续点击卡片空白处和两个按钮，对照高亮边框判断事件停在哪一层。'
      ],
      checks: [
        '点击卡片空白区域，卡片出现选中边框',
        '点击“完成”或“编辑”，卡片选中态不变，按钮原功能仍然执行',
        '浏览器控制台没有 “Avoid mutating a prop” 或事件相关的报错'
      ],
      answer:
        '根节点写 @click="selected = true" 和 :style="{ outline: selected ? \'2px solid #1f8a5b\' : \'none\' }"；两个按钮写 @click.stop="$emit(...)"。.stop 阻止冒泡到 article，不需要在方法里再判断 event.target。'
    },
    pitfalls: [
      '在方法里同时调用 preventDefault 又加 .prevent，重复且难排查；选一种。',
      '把 .self 当成 .stop 用：.self 只保证事件源，不阻止子元素事件继续冒泡到更外层。'
    ],
    interviews: [
      {
        q: '.prevent 和 .stop 的区别？',
        a: '.prevent 调用 event.preventDefault()，取消浏览器默认行为（表单提交、链接跳转）；.stop 调用 event.stopPropagation()，阻止事件继续冒泡到父元素。'
      },
      {
        q: '事件修饰符的顺序为什么重要？',
        a: '修饰符按书写顺序生成代码，例如 @click.self.stop 与 @click.stop.self 的判断时机不同；混用时先想清楚“先过滤还是先阻止”。'
      }
    ]
  },
  {
    slug: 'list',
    chapter: '03',
    phase: '基础篇',
    day: 'Day 1',
    title: '列表渲染与 key：稳定身份决定 diff 质量',
    point: 'v-for 必须配稳定唯一的 key；key 是 diff 的身份，不是显示序号。',
    subtitle: '列表复用的是节点，不是数据：key 决定 Vue 认哪一行',
    duration: '35 分钟',
    level: '基础',
    summary:
      'v-for 把数组映射成一组节点，key 决定更新时复用哪一份 DOM 与组件实例。用 index 作 key，插入、删除或排序后状态就会串行，这是列表 bug 最常见的来源。',
    tags: ['v-for', 'key', '列表 diff'],
    goals: [
      '用 v-for 渲染数组并给出稳定 key',
      '解释 index 作为 key 在插入、删除、排序时为什么会错位'
    ],
    project: '任务清单和状态列表的列表都用任务 id 作为 key，筛选和移动卡片时才不会串行。',
    concepts: [
      {
        title: 'key 是节点的身份',
        body:
          'Vue 更新列表时按 key 匹配新旧节点，key 相同就复用 DOM 与组件实例。用 index 作 key，插入或排序后同一行数据的 index 变了，Vue 会把旧节点的输入内容、组件状态接到另一条数据上。key 必须来自业务身份，如任务 id，并在同一列表内唯一且稳定。'
      }
    ],
    code: {
      label: 'TaskRows.vue',
      lang: 'vue',
      source: `<template>
  <ul class="task-rows">
    <!-- key 用任务 id：排序、插入后身份不变，输入框才不会串行 -->
    <li v-for="task in sortedTasks" :key="task.id" class="task-row">
      <span class="order">{{ task.id }}</span>
      <input v-model="task.note" placeholder="给这条任务写备注" />
      <button type="button" @click="remove(task.id)">删除</button>
    </li>
  </ul>
</template>

<script>
export default {
  name: 'TaskRows',
  data() {
    return {
      tasks: [
        { id: 'T-01', title: '读模板语法', note: '' },
        { id: 'T-02', title: '写列表 diff', note: '' },
        { id: 'T-03', title: '复盘 key', note: '' }
      ]
    }
  },
  computed: {
    sortedTasks() {
      // 按标题排序，模拟“顺序会变化”的真实列表
      return this.tasks.slice().sort((a, b) => a.title.localeCompare(b.title))
    }
  },
  methods: {
    remove(id) {
      // 不要用 index 删除：排序后 index 与数据已经对不上
      this.tasks = this.tasks.filter((task) => task.id !== id)
    }
  }
}
</script>`
    },
    demo: 'template',
    practice: {
      title: '把 index 换成任务 id',
      brief:
        '在任务清单里亲手制造一次 key 错位，再改回稳定 id，观察输入内容是否跟着任务走。',
      steps: [
        '在 任务卡 里加 data quickNote 和一个 v-model="quickNote" 的输入框，让每张卡都有可观察的本地状态。',
        '在 任务列表 把 v-for 改成 (task, index) 且 key 用 index，再加一个按优先级排序的开关。',
        '给两张卡输入不同备注后打开排序，观察备注是否错位；再把 key 改回 task.id 重复一次。'
      ],
      checks: [
        '用 index 作 key 并排序后，输入框里的备注跟着行号走，而不是跟着任务标题走',
        '改回 :key="task.id" 后，同一任务的备注在排序前后始终留在它自己的卡片里',
        '控制台没有重复 key 的警告'
      ],
      answer:
        '问题不在 v-for，而在 key：index 描述的是位置，排序后位置换了，Vue 就把旧行复用到新位置。key 应写业务 id，如 :key="task.id"；删除也用 id 过滤，不要用 splice(index, 1) 猜位置。'
    },
    pitfalls: [
      '把 index 当 key，列表一排序或插入，输入框和组件内部状态就串到别的行。',
      '在同一个列表里用可能重复的值（如标题）作 key，Vue 会报警并复用错节点。'
    ],
    interviews: [
      {
        q: 'Vue 2 的 key 在 diff 里起什么作用？',
        a: 'key 是新旧节点匹配的依据，相同 key 的节点会被复用，包括组件实例与 DOM 状态；没有 key 时按位置就地复用，列表顺序变化容易错位。'
      },
      {
        q: '为什么不要在 v-for 里同时用 v-if？',
        a: 'Vue 2 中 v-for 优先级高于 v-if，会先遍历再逐项判断，浪费渲染且语义不清；应先 computed 过滤，再对结果 v-for。'
      }
    ]
  },
  {
    slug: 'form',
    chapter: '04',
    phase: '基础篇',
    day: 'Day 1',
    title: '表单 v-model：输入、选择与修饰符',
    point: 'v-model 按控件类型绑定 value / checked，并用 .trim、.number、.lazy 控制写回时机与类型。',
    subtitle: '一个 v-model 背后，是不同控件各自的取值协议',
    duration: '35 分钟',
    level: '基础',
    summary:
      '文本框、下拉框、复选框和单选按钮对“值”的定义并不一样，v-model 把这些协议封装成同一条指令。修饰符再补上清洗与同步时机，表单数据就能保持干净且可预测。',
    tags: ['v-model', '表单控件', '修饰符'],
    goals: [
      '在 input、textarea、select、checkbox 上正确使用 v-model',
      '用 .trim / .number / .lazy 控制值的清洗与同步时机'
    ],
    project: '新建 / 编辑任务表单的标题、状态、优先级、专注时长都靠 v-model 收进同一份 form。',
    concepts: [
      {
        title: 'v-model 是控件协议的语法糖',
        body:
          '文本输入监听 input 取 value，checkbox 监听 change 取 checked，select 取选中项 value。v-model 把“读值 + 写回”合成一条指令，修饰符再改细节：.trim 去首尾空格，.number 转数字，.lazy 把同步时机改到 change。'
      }
    ],
    code: {
      label: 'TaskQuickForm.vue',
      lang: 'vue',
      source: `<template>
  <form class="quick-form" @submit.prevent="submit">
    <!-- .trim 去掉首尾空格，.lazy 改为失焦后再同步 -->
    <input v-model.trim.lazy="form.title" placeholder="任务标题" />

    <textarea v-model="form.description" rows="2" placeholder="补充说明"></textarea>

    <select v-model="form.status">
      <option value="todo">待开始</option>
      <option value="doing">进行中</option>
      <option value="done">已完成</option>
    </select>

    <!-- 数字框加 .number，空值仍是空字符串，提交前要兜底 -->
    <input v-model.number="form.focusMinutes" type="number" min="5" max="180" />

    <label>
      <input v-model="form.urgent" type="checkbox" />
      今天必须完成
    </label>

    <button type="submit" :disabled="!form.title">保存</button>
  </form>
</template>

<script>
export default {
  name: 'TaskQuickForm',
  data() {
    return {
      form: {
        title: '',
        description: '',
        status: 'todo',
        focusMinutes: 20,
        urgent: false
      }
    }
  },
  methods: {
    submit() {
      // 复制一份再派发，避免父组件直接持有子组件内部对象
      this.$emit('save', {
        ...this.form,
        focusMinutes: Number(this.form.focusMinutes) || 20
      })
    }
  }
}
</script>`
    },
    demo: 'template',
    practice: {
      title: '把任务表单的输入协议补全',
      brief:
        '在 src/components/demos/TemplateLab.vue 上验证三个修饰符：标题去空格、数字转类型、勾选框写回布尔值。',
      steps: [
        '把标题输入改为 v-model.trim.lazy="form.title"，先敲首尾空格再失焦，观察 form.title。',
        '保持 v-model.number 的专注时长，把输入框清空后提交，在 handleSubmit 里打印 payload 确认是 20。',
        '新增一个“今天必须完成”复选框 v-model="form.urgent"，并在提交 payload 里带上 urgent 布尔值。'
      ],
      checks: [
        '标题输入 “  读书  ” 失焦后，form.title 变成 “读书”',
        '清空专注时长后提交，payload.focusMinutes 为 20',
        '勾选复选框后提交，payload.urgent === true；取消勾选为 false'
      ],
      answer:
        'v-model.trim.lazy 负责在 change 时清洗；.number 遇到空串不会变成 0，所以提交时写 Number(this.form.focusMinutes) || 20；checkbox 的 v-model 直接绑定布尔字段，不需要 :value。'
    },
    pitfalls: [
      '给 checkbox 写 v-model 又写 :value，把布尔状态和选项值混在一起。',
      '以为 .number 会把空串变成 0：空输入仍是空串，提交前必须自己兜底。'
    ],
    interviews: [
      {
        q: 'v-model 在自定义组件上默认展开成什么？',
        a: 'Vue 2 默认是 :value="x" 加 @input="x = $event"，并可通过 model 选项改写 prop 与 event 名。'
      },
      {
        q: '.lazy 修饰符改变了什么？',
        a: '把监听事件从 input 改成 change，输入过程中不写回，失焦或回车后才同步，适合校验或性能敏感场景。'
      }
    ]
  },
  {
    slug: 'style',
    chapter: '05',
    phase: '基础篇',
    day: 'Day 1',
    title: 'Class 与 Style 绑定：把状态映射成样式',
    point: '用 :class 的对象 / 数组语法和 :style 的对象语法，把状态直接映射成类名与内联样式。',
    subtitle: '不要再拼 className：让状态自己决定样式',
    duration: '30 分钟',
    level: '基础',
    summary:
      '静态样式写 class，随状态变化的样式写绑定。对象语法负责开关类名，:style 负责运行时数值，两者都把“现在长什么样”变成数据推导的结果。',
    tags: ['class 绑定', 'style 绑定', '状态样式'],
    goals: [
      '用对象语法按布尔状态切换类名',
      '用 :style 传递动态颜色、宽度等运行时值'
    ],
    project: '任务卡的逾期、选中、优先级配色，全部由 :class / :style 从数据推导。',
    concepts: [
      {
        title: '样式是状态的投影',
        body:
          '静态类名写 class，随状态变化的类名写 :class。对象语法用布尔值开关类名，数组语法组合多组类；需要运行时数值（颜色、宽度）时用 :style 对象。这样样式永远由数据推导，不需要 querySelector 手动加类，也不会和 Vue 的重新渲染打架。'
      }
    ],
    code: {
      label: 'StatusPill.vue',
      lang: 'vue',
      source: `<template>
  <span
    class="status-pill"
    :class="[toneClass, { 'is-overdue': overdue, 'is-done': status === 'done' }]"
    :style="pillStyle"
  >
    {{ label }}
  </span>
</template>

<script>
const TONES = {
  todo: { className: 'tone-slate', color: '#5b6770' },
  doing: { className: 'tone-amber', color: '#a86a12' },
  done: { className: 'tone-green', color: '#1f7a4d' }
}

export default {
  name: 'StatusPill',
  props: {
    status: { type: String, default: 'todo' },
    overdue: { type: Boolean, default: false }
  },
  computed: {
    toneClass() {
      // 状态到类名的映射集中在一处，模板里不再写三元表达式
      return (TONES[this.status] || TONES.todo).className
    },
    pillStyle() {
      const tone = TONES[this.status] || TONES.todo
      return {
        color: tone.color,
        borderColor: this.overdue ? '#c0392b' : tone.color
      }
    },
    label() {
      if (this.status === 'done') return '已完成'
      if (this.status === 'doing') return this.overdue ? '进行中 · 已逾期' : '进行中'
      return '待开始'
    }
  }
}
</script>`
    },
    demo: null,
    practice: {
      title: '把任务卡的状态样式改成绑定',
      brief:
        '在 src/components/demos/TemplateLab.vue 上，用 :class 对象与 :style 对象表达优先级和逾期，不再手拼整串类名。',
      steps: [
        '给根节点保留 task- 状态类，再追加对象语法 :class="{ \'is-high\': task.priority === \'high\', \'is-overdue\': overdue }"。',
        '给优先级标签加 :style="{ color: priorityMeta.tone === \'rose\' ? \'#c0392b\' : \'#4f7cac\' }"。',
        '在任务清单把一条高优先任务改为已完成，再改回进行中，用 DevTools 观察 is-high 与 is-overdue 的开合。'
      ],
      checks: [
        'DevTools 中任务卡同时存在 task-doing 这类状态类和 is-high 条件类，数组语法没有被字符串覆盖',
        '高优先任务的优先级文字为红色，中 / 低优先为蓝色，改数据后即时变化',
        '逾期任务的根节点出现 is-overdue，改截止日后类名立即消失'
      ],
      answer:
        'class 与 :class 会合并，不需要二选一；条件类写对象 { \'is-high\': 条件 }，动态颜色写 :style="{ color: ... }"。不要用模板字符串拼整段 class，条件一多就无法排查。'
    },
    pitfalls: [
      '在 :class 里做字符串拼接，类名一多就难判断哪个状态生效。',
      '把静态类名也写进 :class 对象，模板冗长；静态的留在 class 上即可。'
    ],
    interviews: [
      {
        q: 'class 和 style 绑定支持哪些语法？',
        a: 'class 支持字符串、对象、数组；style 支持对象、数组，键可用 camelCase 或 kebab-case，Vue 会合并静态与动态部分。'
      },
      {
        q: '为什么避免手动操作 className？',
        a: 'Vue 重新渲染会覆盖你手改的类名，状态与 DOM 脱节；绑定让类名成为渲染结果的一部分，可预测、可回放。'
      }
    ]
  },
  {
    slug: 'reactivity',
    chapter: '06',
    phase: '基础篇',
    day: 'Day 1',
    title: '响应式与 $set：Vue 2 的追踪边界',
    point: 'Vue 2 只追踪初始化时就存在的属性；新增、删除属性和数组索引赋值要用 $set / $delete / 变更方法。',
    subtitle: 'Object.defineProperty 的边界，以及越过边界的正确姿势',
    duration: '40 分钟',
    level: '基础',
    summary:
      'Vue 2 的响应式依赖初始化时的属性遍历，之后新增的键、删除的键和数组下标都不在追踪范围内。认识这条边界，才能解释“值变了页面没变”的经典现象并正确修复。',
    tags: ['响应式', '$set', '$delete'],
    goals: [
      '解释 Vue 2 为什么监听不到新增属性与索引赋值',
      '用 this.$set / this.$delete 修复对象，用 splice 修复数组'
    ],
    project: '任务对象新增字段（如提醒时间、临时标记）时，用 $set 保证列表和详情同步刷新。',
    concepts: [
      {
        title: 'defineProperty 只认识初始化时的键',
        body:
          'Vue 2 实例化时递归遍历 data，用 Object.defineProperty 把已有属性转成 getter / setter。之后再给对象加新键，这个键没有 setter，依赖收集不到；数组索引赋值同理。新增用 this.$set，删除用 this.$delete，数组用 push、splice 等被重写的方法。'
      }
    ],
    code: {
      label: 'ProfileEditor.vue',
      lang: 'vue',
      source: `<template>
  <section class="profile-editor">
    <p>昵称：{{ profile.nickname || '未设置' }}</p>
    <p>标签：{{ tags.join(' / ') || '暂无' }}</p>

    <button type="button" @click="addNickname">设置昵称</button>
    <button type="button" @click="removeNickname">删除昵称</button>
    <button type="button" @click="replaceFirstTag">替换第一个标签</button>
  </section>
</template>

<script>
export default {
  name: 'ProfileEditor',
  data() {
    return {
      // nickname 没有出现在初始对象里，直接赋值不会触发更新
      profile: { name: '星野' },
      tags: ['Vue2', '响应式']
    }
  },
  methods: {
    addNickname() {
      // 新增键必须走 $set，才会补上 getter / setter
      this.$set(this.profile, 'nickname', '小星')
    },
    removeNickname() {
      // 删除键用 $delete，模板里的 nickname 才会重新求值
      this.$delete(this.profile, 'nickname')
    },
    replaceFirstTag() {
      // 数组索引赋值不会触发更新，用 splice 替换
      this.tags.splice(0, 1, 'Vue 2.7')
    }
  }
}
</script>`
    },
    demo: 'reactivity',
    practice: {
      title: '给任务对象安全地加一个提醒字段',
      brief:
        '在 src/components/demos/ReactivityLab.vue 里用本地对象复现“新增属性不响应”，再用 $set / $delete 修复。',
      steps: [
        '在 详情区 的 data 里加 reminder: { note: "" }，模板加一行 {{ reminder.extra }}，先直接写 this.reminder.extra = "明天提醒"。',
        '点击按钮发现页面不更新后，把赋值改成 this.$set(this.reminder, "extra", "明天提醒")，再点一次。',
        '加一个“清除提醒”按钮，用 this.$delete(this.reminder, "extra")，并确认模板回到空值。'
      ],
      checks: [
        '直接赋值的那一次点击，页面上的提醒文字不变（可在控制台确认 reminder.extra 已有值）',
        '改用 $set 后，同一位置立即显示“明天提醒”',
        '点击清除后文字消失，且 Vue Devtools 里 reminder 不再有 extra 键'
      ],
      answer:
        '对象新增键用 this.$set(obj, key, value)，删除用 this.$delete(obj, key)；数组用 splice 或整体替换。不要用 $set 改 Vuex state（严格模式会报错），store 里应走 mutation。'
    },
    pitfalls: [
      '用 this.profile.age = 18 新增属性，控制台有值但页面不更新。',
      '用数组下标赋值 this.list[0] = x，视图不动；应使用 splice 或 this.$set。'
    ],
    interviews: [
      {
        q: 'Vue 2 的响应式原理一句话？',
        a: '初始化时递归遍历 data，用 Object.defineProperty 把属性转成 getter / setter；渲染时收集依赖，setter 触发时通知 watcher 更新。'
      },
      {
        q: '$set 做了什么？',
        a: '给对象新增响应式属性并触发依赖通知；如果目标已经是响应式对象，会调用 defineReactive 后 notify，数组则用 splice。'
      }
    ]
  },
  {
    slug: 'computed',
    chapter: '07',
    phase: '基础篇',
    day: 'Day 1',
    title: '计算属性：缓存、依赖与可写 getter',
    point: 'computed 依赖响应式数据做缓存，依赖不变就不重新求值；需要写回时用 get / set。',
    subtitle: '缓存不是优化项，而是 computed 的语义',
    duration: '35 分钟',
    level: '基础',
    summary:
      'computed 把“由状态推导出的值”写成一个带缓存的属性，依赖不变时直接复用上次结果。需要反向写回时，用 get / set 把一次赋值翻译成对源数据的修改。',
    tags: ['computed', '缓存', 'getter/setter'],
    goals: [
      '说明 computed 的缓存何时失效',
      '用 get / set 写一个可读可写的计算属性'
    ],
    project: '任务总时长、完成率、筛选后的列表都由 computed 派生，模板不重复算。',
    concepts: [
      {
        title: '缓存由依赖决定',
        body:
          'computed 第一次求值时会收集依赖，之后只要依赖没变就直接返回缓存，不重新执行函数；依赖变化才标脏，并在下次读取时重算。它必须返回一个值，不能发请求或改 state。需要双向写回时，用对象形式提供 get 与 set，set 里再去改真正的源数据。'
      }
    ],
    code: {
      label: 'TaskSummary.vue',
      lang: 'vue',
      source: `<template>
  <section class="task-summary">
    <p>共 {{ total }} 条，完成 {{ doneCount }} 条，完成率 {{ rate }}%</p>
    <label>
      完成率（可直接改）
      <input v-model.number="rate" type="number" min="0" max="100" />
    </label>
  </section>
</template>

<script>
export default {
  name: 'TaskSummary',
  data() {
    return {
      tasks: [
        { id: 1, done: true },
        { id: 2, done: false },
        { id: 3, done: true }
      ]
    }
  },
  computed: {
    total() {
      // 只有 tasks 变化时才重新求值
      return this.tasks.length
    },
    doneCount() {
      return this.tasks.filter((task) => task.done).length
    },
    rate: {
      get() {
        return this.total ? Math.round((this.doneCount / this.total) * 100) : 0
      },
      set(value) {
        // 可写 computed：把百分比换算成“要完成几条”，再改源数据
        const target = Math.round(((Number(value) || 0) / 100) * this.total)
        this.tasks.forEach((task, index) => {
          task.done = index < target
        })
      }
    }
  }
}
</script>`
    },
    demo: 'reactivity',
    practice: {
      title: '把总时长抽成 computed，并写一个可写状态',
      brief:
        '在 src/components/demos/RouterBasicsLab.vue 与 详情区.vue 上验证缓存和 get / set 两个特性。',
      steps: [
        '在 任务列表 的 computed 里加 totalFocus（filteredTasks 的 focusMinutes 求和），函数第一行打印“重算 totalFocus”，显示在列表标题旁。',
        '打开再关闭“新建任务”弹窗，控制台不出现重算日志；切换状态筛选，日志才出现一次——说明缓存取决于依赖。',
        '在 详情区 加可写 computed statusIndex（get 把 status 映射为 0/1/2，set 调用 setStatus），模板加 v-model.number="statusIndex"，改数字验证状态切换。'
      ],
      checks: [
        'totalFocus 等于当前筛选结果里所有任务 focusMinutes 之和',
        '开关新建任务弹窗时 totalFocus 没有重新计算，切换筛选时才重算',
        '把 statusIndex 从 0 改到 2，任务状态从“待开始”切到“已完成”，页面 pill 与 toast 同步变化'
      ],
      answer:
        'totalFocus() { return this.filteredTasks.reduce((sum, task) => sum + task.focusMinutes, 0) }；statusIndex 用 get() 返回 ["todo", "doing", "done"].indexOf(task.status)，set(value) 里调用 setStatus(["todo", "doing", "done"][value])。缓存不是手动加的，依赖不变就不执行。'
    },
    pitfalls: [
      '在 computed 里改 state 或发请求，造成无限更新与不可追踪的副作用。',
      '把随机数、Date.now() 放进 computed，缓存会让它永远停在第一次的值。'
    ],
    interviews: [
      {
        q: 'computed 的缓存是怎么实现的？',
        a: 'computed watcher 持有一个 dirty 标记，依赖变化时置脏；读取时才重新求值，依赖未变直接返回缓存值。'
      },
      {
        q: 'computed 和 methods 的区别？',
        a: 'computed 依赖不变会复用缓存，methods 每次调用都执行；模板里用 computed 表达派生值，用 methods 处理事件与动作。'
      }
    ]
  },
  {
    slug: 'watch',
    chapter: '08',
    phase: '基础篇',
    day: 'Day 1',
    title: '侦听器：副作用、deep 与 immediate',
    point: 'watch 用来在某个值变化后执行副作用，deep 监听对象内部、immediate 立即跑一次，异步与清理要自己负责。',
    subtitle: '派生值用 computed，发生变化后要做的事用 watch',
    duration: '35 分钟',
    level: '基础',
    summary:
      'watch 观察一个值的变化并执行动作，适合请求、存储、同步 URL 这类副作用。deep 与 immediate 分别控制监听深度和首次执行，防抖与销毁清理则决定它是否可靠。',
    tags: ['watch', 'deep', 'immediate'],
    goals: [
      '区分 watch 与 computed 的职责边界',
      '用 deep / immediate 与 handler 处理对象监听和初始化'
    ],
    project: '任务筛选变化后写回 URL、表单被编辑时自动保存草稿，都是 watch 的落点。',
    concepts: [
      {
        title: 'watch 观察的是变化这件事',
        body:
          'computed 关心“当前值是什么”，watch 关心“值变了之后做什么”。它适合请求、写 localStorage、同步 URL 等副作用。监听对象内部要加 deep，但会递归遍历；需要初始化执行用 immediate；连续触发要防抖，销毁前清掉定时器与订阅。'
      }
    ],
    code: {
      label: 'FilterWatcher.vue',
      lang: 'vue',
      source: `<template>
  <section class="filter-watcher">
    <input v-model.trim="filters.keyword" placeholder="搜索关键词" />
    <select v-model="filters.status">
      <option value="all">全部</option>
      <option value="todo">待开始</option>
      <option value="doing">进行中</option>
    </select>
  </section>
</template>

<script>
export default {
  name: 'FilterWatcher',
  data() {
    return {
      // 监听整个对象，字段变化也要触发
      filters: { keyword: '', status: 'all' },
      timer: null
    }
  },
  watch: {
    filters: {
      // immediate：组件创建后先跑一次，把初始条件同步出去
      immediate: true,
      // deep：对象内部任意字段变化都触发，代价是递归遍历
      deep: true,
      handler(value) {
        if (this.timer) clearTimeout(this.timer)
        // 防抖：停止输入 300ms 后才真正产生副作用
        this.timer = setTimeout(() => {
          this.$emit('change', { ...value })
        }, 300)
      }
    }
  },
  beforeDestroy() {
    // 组件销毁前必须清理定时器，否则回调仍会操作已销毁实例
    if (this.timer) clearTimeout(this.timer)
  }
}
</script>`
    },
    demo: 'reactivity',
    practice: {
      title: '给任务表单加自动草稿',
      brief:
        '在 src/components/demos/TemplateLab.vue 里用 watch 监听整份 form，做 500ms 防抖后写入 localStorage，并在销毁前清理。',
      steps: [
        '给 form 加 watch: { form: { deep: true, handler() {...} } }，用 setTimeout 500ms 把 JSON.stringify(this.form) 写入 task-form-draft。',
        '修改标题、切换状态，观察 Application → Local Storage 里只在停止操作约 500ms 后更新一次。',
        '在 beforeDestroy 里 clearTimeout，并加一个“清空草稿”按钮删除这个 key。'
      ],
      checks: [
        '连续快速输入时 localStorage 不会每个按键都写，停止约 500ms 后才出现最新 JSON',
        '切换状态下拉框也能触发草稿更新（deep 生效）',
        '关闭弹窗后修改不再写入，点击清空后 task-form-draft 被删除'
      ],
      answer:
        'form: { deep: true, handler() { clearTimeout(this.timer); this.timer = setTimeout(() => localStorage.setItem("task-form-draft", JSON.stringify(this.form)), 500) } }；对象内部字段变化只有 deep 才能触发。副作用涉及计时器时，beforeDestroy 必须清理。'
    },
    pitfalls: [
      'watch 里改被监听的值，造成无限循环；需要中间变量或换 computed。',
      '监听大对象开 deep，每次深层变化都遍历，列表大时明显卡顿。'
    ],
    interviews: [
      {
        q: 'computed 和 watch 怎么选？',
        a: '需要“由现有状态算出一个值”用 computed；需要在变化后执行动作（请求、存储、跳转）用 watch。'
      },
      {
        q: 'deep 和 immediate 分别解决什么？',
        a: 'deep 让对象内部属性变化也能触发；immediate 让监听在创建时立即执行一次，适合初始化同步。'
      }
    ]
  },
  {
    slug: 'components',
    chapter: '09',
    phase: '组件与复用',
    day: 'Day 2',
    title: '组件与 props：单向数据流的起点',
    point: '父组件用 props 传数据、子组件只读；用 type / required / default / validator 把输入契约写清楚。',
    subtitle: 'props 是组件的公开 API，不是随便接的变量',
    duration: '40 分钟',
    level: '进阶',
    summary:
      'props 把父组件的数据以只读方式交给子组件，子组件负责展示与交互，不负责改源数据。把类型、必填和校验写清楚，组件边界才会在开发阶段就暴露问题。',
    tags: ['props', '单向数据流', 'props 校验'],
    goals: [
      '为组件定义带类型、必填与默认值的 props',
      '解释为什么子组件不能直接修改 prop'
    ],
    project: 'ProductCard、任务卡 都通过 props 接收数据，父组件才是数据的拥有者。',
    concepts: [
      {
        title: 'props 是只读输入',
        body:
          'props 是父组件传给子组件的数据，子组件只读。Vue 2 在开发环境校验 type、required、default 与 validator，提前暴露契约错误。需要修改时不要直接赋值 prop，而应 emit 事件让父组件改源数据；本地展示可派生 computed。'
      }
    ],
    code: {
      label: 'PriceTag.vue',
      lang: 'vue',
      source: `<template>
  <p class="price-tag">{{ label }}：¥ {{ displayPrice }}</p>
</template>

<script>
export default {
  name: 'PriceTag',
  props: {
    price: {
      type: Number,
      required: true,
      validator(value) {
        // 契约错误在开发环境就告警，不要等到页面出现负数
        return value >= 0
      }
    },
    label: {
      type: String,
      default: '价格'
    },
    currency: {
      type: String,
      default: 'CNY',
      validator: (value) => ['CNY', 'USD'].includes(value)
    }
  },
  computed: {
    // 子组件只读 price；需要换算时派生新值，不改 prop
    displayPrice() {
      return this.currency === 'USD' ? (this.price / 7).toFixed(2) : this.price
    }
  }
}
</script>`
    },
    demo: 'components',
    practice: {
      title: '给 ProductCard 补全 props 契约',
      brief:
        '在 src/components/ProductCard.vue 上把商品输入写严，并新增一个控制角标显示的布尔开关。',
      steps: [
        '给 product 增加 validator，要求 id、name 存在且 price 为不小于 0 的数字。',
        '新增 showBadge: { type: Boolean, default: true }，用它控制 badge 插槽外层的 v-if。',
        '在 ComponentLab 里临时删掉第二个商品的 price，观察控制台警告；再补回并刷新。'
      ],
      checks: [
        '删掉 price 后控制台出现 “Invalid prop: custom validator check failed”，页面仍能渲染其余内容',
        '给 ProductCard 传 :show-badge="false" 时角标消失，价格与规格不变',
        'DevTools 的 props 面板里 showBadge 显示默认值 true'
      ],
      answer:
        'validator 只返回布尔值，不修改数据：validator(value) { return Boolean(value && value.id && value.name) && typeof value.price === "number" && value.price >= 0 }。布尔开关用 default: true，模板里用 v-if 控制插槽。'
    },
    pitfalls: [
      '子组件直接 this.product.price = 0，父组件数据被悄悄改掉，来源不可追踪。',
      '给对象 prop 写 default: {}：对象默认值必须用函数返回，否则多个实例共享同一份。'
    ],
    interviews: [
      {
        q: 'Vue 2 的 props 校验有哪些选项？',
        a: 'type、required、default、validator；type 可为构造器或数组，default 对对象 / 数组要用工厂函数。'
      },
      {
        q: '为什么不能修改 prop？',
        a: 'prop 属于父组件，直接改会让数据流向变成双向，更新顺序不可控；应 emit 事件由父组件修改，或复制到本地 data。'
      }
    ]
  },
  {
    slug: 'events',
    chapter: '10',
    phase: '组件与复用',
    day: 'Day 2',
    title: '自定义事件与 v-model：把数据流接回去',
    point: '子组件用 $emit 派发事件，父组件用 v-on 接收；自定义组件的 v-model 与 .sync 都是“prop + 事件”的语法糖。',
    subtitle: '事件名、payload 与 v-model 约定，决定组件能否被复用',
    duration: '40 分钟',
    level: '进阶',
    summary:
      '单向数据流不是只读到底：子组件收集用户意图，通过事件把新值交还给父组件。v-model 与 .sync 把这套 prop + 事件写成简洁语法，底层的方向始终没有变。',
    tags: ['$emit', 'v-model', '.sync'],
    goals: [
      '用 $emit 派发带 payload 的事件并在父组件接收',
      '实现自定义组件 v-model 与 .sync 的双向同步'
    ],
    project: '任务卡编辑、商品规格数量回传都通过事件交给父组件，子组件不碰购物车。',
    concepts: [
      {
        title: 'v-model 是 value + input 的约定',
        body:
          '自定义组件的 v-model 默认展开为 :value 与 @input，子组件 emit input 时父组件的绑定值更新；可用 model 选项改 prop 与 event 名。.sync 是 :prop 加 @update:prop 的语法糖，适合同步多个字段。DOM 模板里事件名会被转小写，始终用 kebab-case。'
      }
    ],
    code: {
      label: 'QuantityStepper.vue',
      lang: 'vue',
      source: `<template>
  <div class="stepper">
    <button type="button" :disabled="value <= min" @click="change(-1)">−</button>
    <input :value="value" type="number" @input="onInput" />
    <button type="button" :disabled="value >= max" @click="change(1)">＋</button>
  </div>
</template>

<script>
export default {
  name: 'QuantityStepper',
  // 默认 v-model 使用 value + input；这里显式写出来方便对照
  model: {
    prop: 'value',
    event: 'input'
  },
  props: {
    value: { type: Number, default: 1 },
    min: { type: Number, default: 1 },
    max: { type: Number, default: 9 }
  },
  methods: {
    change(step) {
      // 子组件不直接改 value，只把“用户想要的新值”派发出去
      const next = Math.min(this.max, Math.max(this.min, this.value + step))
      this.$emit('input', next)
    },
    onInput(event) {
      const next = Number(event.target.value)
      this.$emit('input', Number.isNaN(next) ? this.min : next)
    }
  }
}
</script>`
    },
    demo: 'components',
    practice: {
      title: '让规格选择支持 .sync',
      brief:
        '把 ProductCard 内部私藏的 spec 提升为 prop，用 .sync 让父组件接收规格变化。',
      steps: [
        '给 ProductCard 增加 spec: { type: String, default: "" }，删掉 data 里的 spec，select 改成 :value="spec" + @change="$emit(\'update:spec\', $event.target.value)"。',
        '在 ComponentLab 的两个商品数据里各补一个 spec 字段，模板写 :spec.sync="product.spec"。',
        '切换规格，用 DevTools 查看父组件 products 数组里的 spec 是否同步变化。'
      ],
      checks: [
        '切换规格后，ComponentLab 的 products 数据里对应商品的 spec 变为新值',
        'ProductCard 的 data 中不再有 spec，props 中出现 spec',
        '控制台没有 “Avoid mutating a prop directly” 警告'
      ],
      answer:
        '子组件只派发 this.$emit("update:spec", value)；父组件用 :spec.sync="product.spec" 接收。v-model 适合一个主值，.sync 适合多个可同步字段，本质都是 prop + 事件的语法糖。'
    },
    pitfalls: [
      '事件名用 camelCase（如 updateSpec），DOM 模板里会被转小写，父组件监听不到。',
      '在子组件里直接修改父组件传入的对象内部字段，虽然不报错，但绕过了事件契约。'
    ],
    interviews: [
      {
        q: '自定义组件如何支持 v-model？',
        a: '默认接收 value prop、emit input 事件；也可通过 model 选项改成任意 prop / event 名。'
      },
      {
        q: '.sync 和 v-model 的区别？',
        a: 'v-model 一个组件只有一个默认绑定；.sync 可给多个 prop 加 update:xxx，本质都是 prop + 事件的语法糖。'
      }
    ]
  },
  {
    slug: 'slots',
    chapter: '11',
    phase: '组件与复用',
    day: 'Day 2',
    title: '插槽、动态组件与 keep-alive：把结构控制权交出去',
    point: '默认插槽、具名插槽与作用域插槽分别解决整块内容、多个位置、子组件数据给父组件渲染的定制需求。',
    subtitle: '组件保留行为，使用方决定长什么样',
    duration: '45 分钟',
    level: '进阶',
    summary:
      '插槽让组件把“内容长什么样”交回给使用方，自己只负责时机、布局与数据。默认、具名、作用域三种插槽覆盖从整块内容到数据回传的不同粒度。',
    tags: ['slot', '具名插槽', '作用域插槽'],
    goals: [
      '用默认插槽与具名插槽拆出可定制区域',
      '用作用域插槽把子组件数据交给父组件渲染'
    ],
    project: 'DemoShell 的正文 / footer、ProductCard 的角标与小计，都靠插槽把结构交给使用方。',
    concepts: [
      {
        title: '插槽是内容的占位与回传',
        body:
          '默认插槽接收整块内容，具名插槽用 name 区分多个区域，作用域插槽通过 :data 把子组件内部数据回传给父组件，由父组件决定怎么渲染。子组件只负责“什么时候显示、给什么数据”，父组件负责“长什么样”。Vue 2.6+ 统一用 v-slot 语法，旧写法仅用于读旧代码。'
      }
    ],
    code: {
      label: 'PanelCard.vue',
      lang: 'vue',
      source: `<template>
  <section class="panel-card">
    <header class="panel-head">
      <!-- 具名插槽：标题区域由父组件决定 -->
      <slot name="head">
        <h3>{{ title }}</h3>
      </slot>
    </header>

    <div class="panel-body">
      <!-- 默认插槽：整块正文 -->
      <slot></slot>
    </div>

    <footer v-if="$slots.foot" class="panel-foot">
      <!-- 作用域插槽：把内部统计回传给父组件 -->
      <slot name="foot" :count="items.length" :done="doneCount"></slot>
    </footer>
  </section>
</template>

<script>
export default {
  name: 'PanelCard',
  props: {
    title: { type: String, default: '面板' },
    items: { type: Array, default: () => [] }
  },
  computed: {
    doneCount() {
      // 子组件只算数据，渲染方式交给父组件
      return this.items.filter((item) => item.done).length
    }
  }
}
</script>`
    },
    demo: null,
    practice: {
      title: '把 DemoShell 的 footer 改成作用域插槽',
      brief:
        '在 src/components/DemoShell.vue 与 任务列表.vue 上练习具名插槽和作用域插槽的回传。',
      steps: [
        '在 DemoShell 的 footer 插槽上加 :width="width"，让使用方拿到当前弹窗宽度。',
        '在 任务列表 的 DemoShell 里加 <template #footer="{ width }">当前宽度：{{ width }}</template>。',
        '把 DemoShell 的 width 改成 720px，确认 footer 文案跟着变，而不是父组件写死。'
      ],
      checks: [
        '弹窗底部显示“当前宽度：640px”，数值来自子组件插槽作用域',
        '把 width 改为 720px 后，footer 文案同步变为 720px',
        '弹窗正文仍然出现在 modal-body，footer 内容没有混进正文'
      ],
      answer:
        '子组件写 <slot name="footer" :width="width">，父组件写 <template #footer="{ width }">。作用域插槽的数据只能由子组件提供，父组件不能反向访问子组件 data。'
    },
    pitfalls: [
      '具名插槽写成 <template slot="footer"> 又混用 v-slot，旧新语法混写会报错。',
      '在父组件里想直接访问子组件 data 来渲染插槽，普通插槽做不到，必须用作用域插槽回传。'
    ],
    interviews: [
      {
        q: '作用域插槽解决了什么问题？',
        a: '让父组件在渲染插槽内容时拿到子组件内部数据，实现“结构由父组件定、数据由子组件给”的解耦。'
      },
      {
        q: 'Vue 2.6 之后插槽语法有什么变化？',
        a: '统一为 v-slot（简写 #），替代 slot 与 slot-scope；作用域插槽写在 <template #name="{ prop }"> 上。'
      }
    ]
  },
  {
    slug: 'lifecycle',
    chapter: '12',
    phase: '组件与复用',
    day: 'Day 2',
    title: '生命周期、ref 与 nextTick：精确控制 DOM 时机',
    point: '生命周期钩子标记实例与 DOM 的时间点；ref 与 $nextTick 用来精确拿到挂载后、更新后的 DOM。',
    subtitle: '在正确的时机做正确的事：created 取数、mounted 摸 DOM、beforeDestroy 清理',
    duration: '45 分钟',
    level: '进阶',
    summary:
      'created、mounted、updated、beforeDestroy 各自对应实例与 DOM 的不同阶段，父子组件的执行顺序也并不相同。ref 与 $nextTick 让我们在正确的时间点操作真实 DOM，而不是靠猜测。',
    tags: ['生命周期', 'ref', '$nextTick'],
    goals: [
      '说出 created、mounted、updated、beforeDestroy 的关键差异',
      '用 ref 访问 DOM / 子组件，用 $nextTick 读取更新后的 DOM'
    ],
    project: '任务详情页挂载后聚焦输入框、弹窗销毁时解绑键盘监听，都依赖生命周期。',
    concepts: [
      {
        title: 'DOM 与数据不在同一时刻就绪',
        body:
          'beforeCreate 时 data 不可用，created 能访问 data 但 DOM 未挂载，mounted 才能通过 ref 拿到真实元素。DOM 更新是异步批量的，改完立刻读仍是旧值，要等 this.$nextTick。父先 created 再子 created，子先 mounted；销毁时父先 beforeDestroy。'
      }
    ],
    code: {
      label: 'AutoFocusInput.vue',
      lang: 'vue',
      source: `<template>
  <section class="auto-focus">
    <input ref="keyword" v-model.trim="keyword" placeholder="搜索任务" />
    <p ref="hint">{{ hint }}</p>
    <button type="button" @click="updateHint">更新提示</button>
  </section>
</template>

<script>
export default {
  name: 'AutoFocusInput',
  data() {
    return {
      keyword: '',
      hint: '初始提示',
      timer: null
    }
  },
  mounted() {
    // mounted 时 ref 才指向真实 DOM，可以安全聚焦
    this.$refs.keyword.focus()
    this.timer = setInterval(() => {
      this.hint = '已搜索 ' + this.keyword.length + ' 个字'
    }, 1000)
  },
  beforeDestroy() {
    // 定时器属于外部资源，销毁前必须清掉，否则回调仍会改已销毁实例
    clearInterval(this.timer)
    this.timer = null
  },
  methods: {
    updateHint() {
      this.hint = '正在搜索：' + (this.keyword || '全部')
      // 数据刚改完，DOM 还是旧文本；nextTick 后再读
      this.$nextTick(() => {
        console.log('更新后的提示：', this.$refs.hint.textContent)
      })
    }
  }
}
</script>`
    },
    demo: 'lifecycle',
    practice: {
      title: '观察父子钩子顺序并控制 DOM 时机',
      brief:
        '用 src/components/LifecycleChild.vue 和 表单.vue 验证 created / mounted / nextTick 的先后。',
      steps: [
        '给 LifecycleChild 的 beforeDestroy 补一条 console.log，在 LifecycleLab 里挂载再卸载，记录 created、mounted、beforeDestroy 的顺序。',
        '给 表单 的标题输入加 ref="titleInput"，在 mounted 里 focus，打开新建任务弹窗确认光标已在标题框。',
        '在 handleSubmit 里先清空 form.title，立刻打印 input.value，再在 this.$nextTick 里打印一次，比较两次结果。'
      ],
      checks: [
        '打开“新建任务”弹窗后，标题输入框自动获得焦点',
        '清空标题后立刻读 DOM 得到旧值，nextTick 回调里读到空串',
        '卸载 LifecycleChild 时先看到 beforeDestroy 日志，再看到父级卸载日志'
      ],
      answer:
        'mounted 里用 this.$refs.titleInput.focus()；改完数据立刻读 DOM 是旧值，因为更新在微任务里批量执行，this.$nextTick(() => ...) 才能读到新值。清理定时器放在 beforeDestroy。'
    },
    pitfalls: [
      '在 created 里通过 ref 操作 DOM，此时 $refs 还是空的。',
      '在 beforeDestroy 忘记清理定时器 / 全局事件，组件卸载后回调继续执行。'
    ],
    interviews: [
      {
        q: 'created 和 mounted 的区别？',
        a: 'created 时实例与 data 就绪但未挂载，拿不到 DOM；mounted 时 $el 已插入，可访问 ref、初始化依赖 DOM 的库。'
      },
      {
        q: '为什么需要 $nextTick？',
        a: 'Vue 把同一轮的数据变更合并到微任务里统一刷新 DOM；nextTick 在该刷新之后执行回调，能读到最新 DOM。'
      }
    ]
  },
  {
    slug: 'reuse',
    chapter: '13',
    phase: '组件与复用',
    day: 'Day 2',
    title: '复用四件套：指令、过滤器、Mixin 与 provide/inject',
    point: '自定义指令操作 DOM、过滤器格式化文本、Mixin 复用选项、provide/inject 跨层传依赖，四者解决不同层级的复用。',
    subtitle: '复用的四种粒度：DOM 行为、文本格式、组件选项、跨层依赖',
    duration: '45 分钟',
    level: '进阶',
    summary:
      '复用不是把所有逻辑塞进一个 Mixin，而是先判断复用的对象是 DOM 行为、文本格式、组件选项还是跨层依赖。选对粒度，代码才会既少又清楚。',
    tags: ['自定义指令', '过滤器', 'Mixin'],
    goals: [
      '写出一个带钩子的自定义指令并解释 bind / inserted 的差异',
      '用过滤器格式化文本、用 provide/inject 跨层传值'
    ],
    project: '受保护页面的 v-focus 指令、日期过滤器、表单 Mixin 与主题 provide 都属于这一层复用。',
    concepts: [
      {
        title: '复用要选对粒度',
        body:
          '自定义指令直接操作 DOM，适合聚焦、权限、拖拽等行为；过滤器只做文本格式化，不改变数据；Mixin 把 data、methods、生命周期合并进组件，适合逻辑复用但要防命名冲突；provide/inject 让祖先向任意后代注入依赖，适合主题与配置。四者粒度不同，不要互相硬套。'
      }
    ],
    code: {
      label: 'ReusePanel.vue',
      lang: 'vue',
      source: `<template>
  <section class="reuse-panel">
    <input v-focus v-model.trim="draft" placeholder="自动聚焦的输入框" />
    <p>保存于：{{ savedAt | shortDate }}</p>
    <p>主题：{{ theme }}</p>
    <button type="button" @click="clearDraft">清空</button>
  </section>
</template>

<script>
// Mixin：多个表单共享草稿字段与清空方法
const draftMixin = {
  data() {
    return { draft: '' }
  },
  methods: {
    clearDraft() {
      this.draft = ''
    }
  }
}

// 局部指令：inserted 时元素已插入 DOM，focus 才会生效
const focus = {
  inserted(el) {
    el.focus()
  }
}

export default {
  name: 'ReusePanel',
  filters: {
    // 过滤器只做展示格式化，不碰原始数据
    shortDate(value) {
      const date = new Date(value)
      return date.getMonth() + 1 + ' 月 ' + date.getDate() + ' 日'
    }
  },
  directives: { focus },
  mixins: [draftMixin],
  inject: {
    // 祖先没有 provide 时回落到浅色主题
    theme: { default: 'light' }
  },
  data() {
    return { savedAt: Date.now() }
  }
}
</script>`
    },
    demo: null,
    practice: {
      title: '把复用四件套各用一次',
      brief:
        '在受保护页面的现有组件上分别落地局部指令、Mixin、provide/inject，并复用全局过滤器。',
      steps: [
        '在 表单 里注册局部指令 focus（bind 与 inserted 各打一条日志），用 v-focus 替换全局指令，确认 inserted 才聚焦成功。',
        '新建 src/mixins/formDraft.js，提供 draftSavedAt 与 markDraftSaved()，在 表单 里 mixins 引入并在页脚显示保存时间。',
        '在 App.vue 里 provide theme: "star"，在 任务卡 里 inject theme 并绑定根节点 :data-theme，复用 main.js 已有的 shortDate 过滤器显示截止日。'
      ],
      checks: [
        '控制台先出现 bind 日志、后出现 inserted 日志，且输入框只在 inserted 后获得焦点',
        '表单 页脚出现 mixin 提供的草稿保存时间，组件自身 data 没有被覆盖',
        '任务卡根节点出现 data-theme="star"，截止日通过 shortDate 过滤器显示为“12 月 5 日”格式'
      ],
      answer:
        '指令钩子 inserted(el) { el.focus() }；Mixin 导出 { data() { return { draftSavedAt: 0 } }, methods: { markDraftSaved() {...} } } 后用 mixins: [formDraft] 引入；祖先 provide() { return { theme: "star" } }，后代 inject: ["theme"]。'
    },
    pitfalls: [
      'Mixin 与组件同名 data / methods：组件自身覆盖 mixin，排查时容易误判来源。',
      '滥用 provide/inject 传业务数据：依赖关系隐式、不可追踪，跨层业务状态应放 Vuex。'
    ],
    interviews: [
      {
        q: '自定义指令的 bind 与 inserted 区别？',
        a: 'bind 在指令绑定到元素时调用，元素尚未插入父节点；inserted 在元素插入 DOM 后调用，需要操作已挂载元素（如 focus）用 inserted。'
      },
      {
        q: 'Mixin 和 provide/inject 的适用场景？',
        a: 'Mixin 复用组件选项与逻辑；provide/inject 跨层级注入依赖（主题、配置、当前用户），不替代 props 的显式数据流。'
      }
    ]
  },
  {
    slug: 'vuex-core',
    chapter: '14',
    phase: '状态与路由',
    day: 'Day 2',
    title: 'Vuex 单向数据流：state/getters/mutations/actions',
    point: 'Vuex 把共享状态收进单一 store：组件读 state/getters，只能通过 commit mutation 同步修改、通过 dispatch action 编排异步。',
    subtitle: '一条修改通道：state → 视图 → action → mutation → state',
    duration: '45 分钟',
    level: '进阶',
    summary:
      'Vuex 的价值不在 API 数量，而在把共享状态的修改收成一条可追踪的通道。组件只 dispatch，action 编排异步与条件，mutation 同步落库，devtools 才能完整回放。',
    tags: ['Vuex', 'mutations', 'actions'],
    goals: [
      '画出 Vuex 单向数据流并说明 mutation 为什么必须同步',
      '用 mapState / mapGetters / mapActions 把 store 接进组件'
    ],
    project: '任务、会话、进度全部进 store，受保护页面任何修改都走 action → mutation。',
    concepts: [
      {
        title: 'mutation 是唯一同步入口',
        body:
          '组件不直接改 store.state，而是 dispatch action；action 可异步、组合多个 mutation，完成后 commit；mutation 必须同步，devtools 才能为每次修改拍下确定快照。getters 是派生缓存，mapState、mapGetters、mapActions 只是把 store 映射进组件的语法糖。'
      }
    ],
    code: {
      label: 'CounterPanel.vue',
      lang: 'vue',
      source: `<template>
  <section class="counter-panel">
    <p>当前：{{ count }}，双倍：{{ double }}</p>
    <p v-if="pending">请求进行中，按钮已锁定</p>
    <button type="button" :disabled="pending" @click="incrementAsync">异步 +1</button>
  </section>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex'

export default {
  name: 'CounterPanel',
  computed: {
    // 命名空间模块：第一个参数写模块名
    ...mapState('counter', ['count', 'pending']),
    ...mapGetters('counter', ['double'])
  },
  methods: {
    // 映射成 dispatch('counter/incrementAsync')，组件不碰 mutation
    ...mapActions('counter', ['incrementAsync'])
  }
}
</script>

<!-- store/counter.js 里：mutation 同步改 count，action 负责异步流程 -->`
    },
    demo: 'vuex-core',
    practice: {
      title: '给计数器补一个带失败回滚的异步 action',
      brief:
        '在 src/store/counter.js 里把异步流程写完整：pending 锁、失败回滚、finally 解锁。',
      steps: [
        '打开 src/store/counter.js，给 incrementAsync 加 try / catch / finally，把 SET_PENDING(false) 放进 finally。',
        '在 await delay 后临时 throw new Error("模拟失败")，点击按钮观察 pending 归位、count 不变；再删掉 throw 复测。',
        '在 VuexCoreLab 里连续快速点击两次，确认第二次在 pending 期间被提前 return，计数只加一次。'
      ],
      checks: [
        '等待期间按钮 disabled，第二次点击不会进入请求体',
        '失败时 pending 仍能回到 false，不会永久锁死',
        'Vue Devtools 的 mutation 列表按顺序出现 SET_PENDING → INCREMENT → SET_PENDING，没有异步 mutation'
      ],
      answer:
        'async incrementAsync({ commit, state }) { if (state.pending) return; commit("SET_PENDING", true); try { await delay(500); commit("INCREMENT") } finally { commit("SET_PENDING", false) } }。mutation 里只做同步赋值，异步等待留在 action。'
    },
    pitfalls: [
      '在 mutation 里写 setTimeout / 请求，devtools 记录的时间点与真实变化不一致。',
      '组件里直接 this.$store.state.counter.count++，严格模式报错且绕过所有 action 逻辑。'
    ],
    interviews: [
      {
        q: '为什么 mutation 必须同步？',
        a: 'devtools 需要在 mutation 提交的瞬间拿到确定的状态快照；异步回调何时完成不可预测，无法正确回放与追踪。'
      },
      {
        q: 'action 与 mutation 的职责怎么分？',
        a: 'mutation 只做同步状态修改；action 负责异步、条件判断、组合多个 mutation，并可返回 Promise 给调用方。'
      }
    ]
  },
  {
    slug: 'vuex-modules',
    chapter: '15',
    phase: '状态与路由',
    day: 'Day 2',
    title: 'Vuex modules 与插件：让 store 可扩展、可持久化',
    point: '用 namespaced module 按业务拆分 store，用 rootState / rootGetters 跨模块读取，用插件订阅 mutation 做持久化。',
    subtitle: '模块让 store 长得下，插件让状态活得久',
    duration: '45 分钟',
    level: '进阶',
    summary:
      '大型 store 按业务拆成 namespaced module，根 store 只负责组装与插件。插件订阅 mutation，把需要长期保留的白名单字段写进本地存储，并控制好恢复顺序。',
    tags: ['Vuex modules', 'namespaced', '插件持久化'],
    goals: [
      '按业务边界拆分 namespaced module 并正确调用',
      '写一个订阅 mutation 的持久化插件并控制恢复顺序'
    ],
    project: 'playground / progress / counter 各自成模块，根 store 只负责组装与持久化插件。',
    concepts: [
      {
        title: '模块是命名空间，插件是订阅者',
        body:
          'namespaced 后，getter、mutation、action 都要带模块前缀，模块内 state 仍是局部的；getter 第三、四个参数是 rootState 与 rootGetters。插件接收 store，用 store.subscribe 监听 mutation 并持久化白名单；恢复快照要在订阅之前，避免恢复动作又写盘。'
      }
    ],
    code: {
      label: 'SessionBadge.vue',
      lang: 'vue',
      source: `<template>
  <section class="module-panel">
    <p>{{ counts.all }} 条便签 · 已完成 {{ doneCount }} 节</p>
    <button type="button" @click="addNote({ text: '新灵感', mood: 'idea' })">
      新增一条灵感
    </button>
  </section>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'

export default {
  name: 'ModulePanel',
  computed: {
    // 命名空间模块：getter 名要带 playground / progress 前缀
    ...mapGetters('playground', ['counts']),
    ...mapGetters('progress', { doneCount: 'count' })
  },
  methods: {
    ...mapActions('playground', ['addNote'])
  }
}
</script>`
    },
    demo: 'vuex-modules',
    practice: {
      title: '给便签模块加“只看灵感”计数并验证命名空间',
      brief:
        '在 src/store/playground.js 里加一个模块内 getter，再在 VuexModulesLab 里用带前缀的方式调用。',
      steps: [
        '在 playground 模块加 getter ideaCount，统计 mood === "idea" 的便签数；保持 namespaced: true。',
        '在 VuexModulesLab 里用 mapGetters("playground", ["filteredNotes", "counts", "ideaCount"]) 取到它，显示在筛选按钮旁。',
        '故意把调用写成 this.$store.getters.ideaCount，确认拿到 undefined，再改回带前缀的正确写法。'
      ],
      checks: [
        '页面上显示的 idea 数量等于当前 idea 便签条数',
        '直接访问 getters.ideaCount 得到 undefined，带 playground/ 前缀才有值',
        '刷新页面后新增 idea 便签，计数与列表同时变化'
      ],
      answer:
        'namespaced 模块的 getter 注册名是 playground/ideaCount；mapGetters 的第一个参数就是命名空间。模块内 getter 第一参数是局部 state，第三个才是 rootState。'
    },
    pitfalls: [
      '模块 namespaced: true 却仍用 commit("ADD_NOTE")，会提示 unknown mutation type。',
      '持久化插件先 subscribe 再恢复快照，恢复动作被当成用户修改写回，形成回环。'
    ],
    interviews: [
      {
        q: 'namespaced 模块里 getter 的参数顺序？',
        a: 'state、getters、rootState、rootGetters；action 的 context 包含 state、getters、rootState、rootGetters、commit、dispatch。'
      },
      {
        q: 'Vuex 插件能做什么？',
        a: '接收 store，订阅 mutation / action，做日志、持久化、埋点、撤销；不能直接替换 state 结构，修改仍应走 mutation。'
      }
    ]
  },
  {
    slug: 'router-basics',
    chapter: '16',
    phase: '状态与路由',
    day: 'Day 2',
    title: 'Router 3 基础：动态参数、嵌套、query 与懒加载',
    point: 'Router 3 用动态参数表达资源身份、用嵌套路由组织布局、用 query 保存可选筛选、用懒加载拆分首屏。',
    subtitle: '把页面切换变成可分享、可刷新、可后退的 URL 状态',
    duration: '45 分钟',
    level: '进阶',
    summary:
      '路由不是页面切换动画，而是可分享的状态描述。动态段说明“看哪一个”，query 说明“怎么筛”，嵌套路由与懒加载则决定页面如何组织与加载。',
    tags: ['动态路由', 'query', '懒加载'],
    goals: [
      '区分 params 与 query 的语义并正确读取',
      '用 children 组织嵌套页面，用动态 import 做路由懒加载'
    ],
    project: '最后的练习册里 /lesson/:slug、列表筛选 query 与按页拆包都来自这一节。',
    concepts: [
      {
        title: 'URL 是页面状态的单一来源',
        body:
          'params 是路径的一部分，表示资源身份，如 /tasks/T-2401；query 是问号后的可选条件，适合筛选与分页，刷新、分享、后退都要能还原。嵌套路由用 children 让父级只负责布局。路由组件用动态 import 懒加载，构建时拆成独立 chunk。'
      }
    ],
    code: {
      label: 'TaskRoutePanel.vue',
      lang: 'vue',
      source: `<template>
  <section class="route-panel">
    <h3>第 {{ slug }} 节</h3>
    <p>来源：{{ from || '直接访问' }}</p>
    <router-link
      :to="{ name: 'lesson', params: { slug: 'watch' }, query: { from: 'router-basics' } }"
    >
      去侦听器一节
    </router-link>
  </section>
</template>

<script>
export default {
  name: 'LessonRoutePanel',
  // 路由配置：{ path: '/lesson/:slug', component: LessonView, props: true }
  props: {
    slug: { type: String, required: true }
  },
  computed: {
    from() {
      return this.$route.query.from
    }
  },
  watch: {
    // 同一组件从 /lesson/list 切到 /lesson/watch，created 不会再执行
    slug(value) {
      console.log('同一组件切到第', value, '节')
    }
  }
}
</script>

<!-- router/index.js：{ path: '/lesson/:slug', component: LessonView, props: true } -->`
    },
    demo: 'router-basics',
    practice: {
      title: '让“仅看逾期”成为可分享的 URL 状态',
      brief:
        '在 src/components/demos/RouterBasicsLab.vue 里新增 overdue query，并验证刷新、后退、分享三种场景。',
      steps: [
        'filters 加 overdue: false，hydrateFromQuery 里按 query.overdue === "1" 还原。',
        '模板加复选框，applyFilters 里写 query.overdue = "1"；在 filteredTasks 之上派生 visibleTasks 过滤逾期。',
        '用 $router.replace 写回，复制地址栏新开标签，确认筛选保持；再把 replace 改 push 对比后退历史。'
      ],
      checks: [
        '勾选后 URL 出现 overdue=1，刷新后复选框仍勾选',
        '任务列表只剩截止日早于今天且未完成的任务',
        '复制链接到新标签打开，筛选条件与结果一致'
      ],
      answer:
        'params 是路径身份，query 是可选项：this.$route.query.overdue === "1" 还原，this.$router.replace({ query }) 写回。replace 不新增历史记录，适合筛选这种高频状态；需要可后退的步骤再用 push。'
    },
    pitfalls: [
      '把筛选状态只放组件 data，刷新就丢，分享链接也还原不了。',
      '在 history 模式下部署忘记服务端 fallback 到 index.html，直接访问子路由会 404。'
    ],
    interviews: [
      {
        q: 'params 和 query 的区别？',
        a: 'params 是路径的一部分，属于资源身份，必填；query 是问号后的键值对，可选、可组合，适合筛选和分页。'
      },
      {
        q: '路由懒加载怎么写、有什么代价？',
        a: 'component: () => import("...")，构建时拆 chunk，首屏更快；代价是首次进入该路由多一次请求，需要 loading 或预取策略。'
      }
    ]
  },
  {
    slug: 'router-guards',
    chapter: '17',
    phase: '状态与路由',
    day: 'Day 2',
    title: 'Router 3 守卫：全局、独享、组件内与鉴权链路',
    point: '用全局 beforeEach、路由独享 beforeEnter、组件内 beforeRouteEnter / Update / Leave 在导航各阶段做判断，并用 meta + redirect 完成鉴权回跳。',
    subtitle: '在进入页面前做决定，并且每条分支只调用一次 next',
    duration: '50 分钟',
    level: '进阶',
    summary:
      '守卫是导航流程上的检查点，三类守卫覆盖全局、单条路由与组件自身三个范围。鉴权链路的难点不在拦截，而在回跳参数的安全校验与 next 的调用纪律。',
    tags: ['导航守卫', '鉴权', 'redirect'],
    goals: [
      '说清三类守卫的执行顺序与适用场景',
      '实现带站内校验的登录回跳，避免开放重定向'
    ],
    project: '在 RouterGuardLab 的本地状态机里走通拦截、登录与安全回跳。',
    concepts: [
      {
        title: '守卫是导航的检查点',
        body:
          '全局 beforeEach 对所有导航生效，路由独享 beforeEnter 只在该记录执行，组件内 beforeRouteEnter 在实例创建前触发，拿不到 this，可给 next 传回调。顺序是全局前置、独享、组件内、全局解析、afterEach；鉴权用 to.matched.some 读 meta，拦截后带站内 redirect。'
      }
    ],
    code: {
      label: 'router.js · 全局守卫',
      lang: 'vue',
      source: `import Vue from 'vue'
import VueRouter from 'vue-router'
import Playground from '../views/Playground.vue'

Vue.use(VueRouter)

const router = new VueRouter({
  mode: 'history',
  routes: [
    { path: '/', name: 'home', component: Playground },
    {
      path: '/practice',
      name: 'practice',
      component: Playground,
      meta: { requiresAuth: true }
    },
    { path: '/login', name: 'login', component: Playground }
  ]
})

router.beforeEach((to, from, next) => {
  const loggedIn = false // 这里换成真实登录态

  if (to.matched.some((record) => record.meta.requiresAuth) && !loggedIn) {
    // 拦截时把原始完整路径放进 query，登录后再回跳
    next({ name: 'login', query: { redirect: to.fullPath } })
    return
  }

  // 每条分支只调用一次 next
  next()
})

export default router`
    },
    demo: 'router-guards',
    practice: {
      title: '在模拟器里走通拦截与安全回跳',
      brief:
        '在 RouterGuardLab.vue 的本地状态机上补全安全回跳，重点验证 redirect 的站内校验。',
      steps: [
        '打开 RouterGuardLab.vue，先读 targets 与 visit：哪些目标被标记 protected，拦截逻辑在哪一行。',
        '读 login()：确认它只接受以 / 开头且不以 // 开头的字符串，否则回 /practice；再故意删掉校验，观察外跳风险。',
        '在未登录状态访问 /lesson/template，登录后确认回到该地址；再把 pendingRedirect 临时改成 https://example.com，确认被拒绝。'
      ],
      checks: [
        '未登录访问受保护地址，模拟浏览器停在登录页，redirect 带有完整路径',
        '登录成功后回到原地址，而不是固定首页',
        'redirect 为外部地址时回落到 /practice，不发生外跳'
      ],
      answer:
        '守卫里 to.matched.some((record) => record.meta.requiresAuth)；拦截 next({ name: "login", query: { redirect: to.fullPath } })；登录页只接受 startsWith("/") && !startsWith("//") 的站内路径，成功后用 replace 回跳。'
    },
    pitfalls: [
      '一个分支里 next() 之后又继续执行并再次 next()，控制台报 “next() called multiple times”。',
      '把 redirect 原样交给 router.replace，攻击者可构造 //evil.com 或 https://... 造成开放重定向。'
    ],
    interviews: [
      {
        q: '三类守卫的执行顺序？',
        a: '全局 beforeEach → 路由独享 beforeEnter → 组件内 beforeRouteEnter → 全局 beforeResolve → afterEach；组件内 beforeRouteUpdate / Leave 在对应时机触发。'
      },
      {
        q: 'beforeRouteEnter 为什么访问不到 this？',
        a: '它在组件实例创建前执行；需要实例时给 next 传回调，Vue 会在实例创建后调用该回调并传入 vm。'
      }
    ]
  }
]

export function getLesson(slug) {
  return lessons.find((lesson) => lesson.slug === slug) || null
}

export function getNeighbors(slug) {
  const index = lessons.findIndex((lesson) => lesson.slug === slug)
  return {
    prev: index > 0 ? lessons[index - 1] : null,
    next: index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null
  }
}
