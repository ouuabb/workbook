// Vue 2 逐节练习模板：只留 TODO，把关键的一两行补上就能运行。
// 所有模板都可以直接复制；多文件练习按步骤里的路径拆开。
export const practices = {
  template: {
    title: '让文本和属性都安全地来自数据',
    focus: '复制到 src/views/Playground.vue，只补 TODO 的三处输出。',
    scaffold: {
      label: 'Playground.vue',
      lang: 'vue',
      source: `<template>
  <div class="card">
    <!-- TODO 1：用双大括号输出 message -->
    <p class="text"></p>

    <!-- TODO 2：给链接绑定 href，不要在模板里写死地址 -->
    <a class="link">打开说明</a>

    <!-- TODO 3：把 safeHtml 当普通文本输出，不要用 v-html -->
    <div class="html-box"></div>
  </div>
</template>

<script>
export default {
  name: 'PracticeTemplate',
  data() {
    return {
      message: '来自 data 的第一行文本',
      docsUrl: 'https://cn.vuejs.org/',
      safeHtml: '<strong>这段字符串只应该显示成文字</strong>'
    }
  }
}
</script>

<style scoped>
.card { padding: 20px; border: 1px solid #ccd8ce; border-radius: 12px; }
.link { display: inline-block; margin: 12px 0; color: #1f6f43; }
.html-box { padding: 8px; background: #f4f6ef; }
</style>`
    },
    steps: [
      '把双大括号、:href、v-text 三处 TODO 补全。',
      '把 safeHtml 的内容改成一段带标签的字符串，确认页面只显示文字。',
      '把 docsUrl 改成空字符串，观察链接行为并解释原因。'
    ],
    checks: [
      'message、链接地址和 safeHtml 都来自 data，模板里没有重复写死',
      '带标签的 safeHtml 没有被浏览器当成 HTML 渲染',
      '给 docsUrl 设置空值后，链接仍能安全显示，不出现 undefined'
    ],
    answer: `<!-- 关键输出 -->
<p class="text">{{ message }}</p>
<a class="link" :href="docsUrl">打开说明</a>
<div class="html-box" v-text="safeHtml"></div>`
  },

  directives: {
    title: '用事件修饰符控制默认行为和冒泡',
    focus: '复制到 src/views/Playground.vue，只补 TODO 的事件处理和修饰符。',
    scaffold: {
      label: 'Playground.vue',
      lang: 'vue',
      source: `<template>
  <div class="card">
    <!-- TODO 1：阻止表单刷新页面 -->
    <form @submit="">
      <input v-model="keyword" placeholder="输入关键词" />
      <button type="submit">提交</button>
    </form>

    <!-- TODO 2：点击按钮只触发一次 -->
    <button class="primary" @click="">只加一次 {{ count }}</button>

    <!-- TODO 3：点击卡片空白处才关闭，点内部按钮不关闭 -->
    <div class="overlay" @click="">
      <div class="dialog" @click="">
        <button @click="close">关闭</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PracticeDirectives',
  data() {
    return { keyword: '', count: 0, open: true }
  },
  methods: {
    submit() { console.log('提交关键词：', this.keyword) },
    addOnce() { this.count += 1 },
    close() { this.open = false }
  }
}
</script>`
    },
    steps: [
      '给 submit 加 .prevent，补上提交方法。',
      '给“只加一次”按钮加 .once，观察第二次点击是否还加。',
      '给遮罩层加 .self，给内层对话框加 .stop。'
    ],
    checks: [
      '提交表单时页面不整页刷新，控制台能打印关键词',
      '计数按钮连续点击只加一次',
      '点击对话框内部不会关闭，点击遮罩空白处才关闭'
    ],
    answer: `<form @submit.prevent="submit">
<button @click.once="addOnce">只加一次 {{ count }}</button>
<div class="overlay" @click.self="close">
  <div class="dialog" @click.stop>...</div>
</div>`
  },

  list: {
    title: '列表只补 key 和唯一标识',
    focus: '复制到 src/views/Playground.vue，补全 v-for、key 和筛选。',
    scaffold: {
      label: 'Playground.vue',
      lang: 'vue',
      source: `<template>
  <div class="card">
    <input v-model.trim="keyword" placeholder="按名称筛选" />
    <ul class="list">
      <!-- TODO 1：遍历 filteredItems，key 用 id -->
      <li v-for="" :key="" class="row">
        <span>{{ item.name }}</span>
        <button @click="remove(item.id)">删除</button>
      </li>
    </ul>
    <p v-if="filteredItems.length === 0" class="hint">没有匹配项</p>
  </div>
</template>

<script>
export default {
  name: 'PracticeList',
  data() {
    return {
      keyword: '',
      items: [
        { id: 1, name: '第一条' },
        { id: 2, name: '第二条' },
        { id: 3, name: '第三条' }
      ]
    }
  },
  computed: {
    filteredItems() {
      // TODO 2：按 keyword 过滤，返回新数组
      return this.items
    }
  },
  methods: {
    remove(id) {
      // TODO 3：用 filter 生成新数组，不要直接改下标
      this.items = this.items.filter((item) => item.id !== id)
    }
  }
}
</script>`
    },
    steps: [
      '补全 v-for 的遍历表达式和 :key。',
      '让筛选框对名称进行不区分大小写的匹配。',
      '删除中间一条，确认剩下的 key 没有变化。'
    ],
    checks: [
      'v-for 有唯一 key，控制台没有重复 key 警告',
      '输入关键词后列表实时过滤，清空后恢复全部',
      '删除中间项后，剩余项的顺序和状态保持正确'
    ],
    answer: `<li v-for="item in filteredItems" :key="item.id">...</li>
filteredItems() {
  const q = this.keyword.toLowerCase()
  return this.items.filter((item) => item.name.toLowerCase().includes(q))
}`
  },

  form: {
    title: '给表单补上双向绑定和修饰符',
    focus: '复制到 src/views/Playground.vue，只改输入项与提交校验。',
    scaffold: {
      label: 'Playground.vue',
      lang: 'vue',
      source: `<template>
  <form class="card" @submit.prevent="submit">
    <!-- TODO 1：去掉首尾空格并实时同步 -->
    <input v-model="" placeholder="姓名" />

    <!-- TODO 2：把输入自动转成数字 -->
    <input v-model="" type="number" placeholder="年龄" />

    <!-- TODO 3：同意条款用布尔值 -->
    <label><input v-model="" type="checkbox" /> 我已阅读</label>

    <button type="submit">保存</button>
    <p v-if="error" class="error">{{ error }}</p>
  </form>
</template>

<script>
export default {
  name: 'PracticeForm',
  data() {
    return { name: '', age: 18, agreed: false, error: '' }
  },
  methods: {
    submit() {
      // TODO 4：姓名为空或未勾选时设置 error；否则打印表单
    }
  }
}
</script>`
    },
    steps: [
      '给三个 v-model 分别加 .trim、.number 和普通绑定。',
      '补全 submit 的校验和错误提示。',
      '输入前后空格、非数字和未勾选状态，分别验证。'
    ],
    checks: [
      '姓名首尾空格被去掉，年龄以 number 类型提交',
      '未勾选条款时出现错误文案，不打印成功结果',
      '修正后再次提交，错误文案消失'
    ],
    answer: `<input v-model.trim="name" />
<input v-model.number="age" type="number" />
<label><input v-model="agreed" type="checkbox" /> 我已阅读</label>
if (!this.name || !this.agreed) { this.error = '请填写姓名并勾选条款'; return }`
  },

  style: {
    title: '把状态映射成 class 和 style',
    focus: '复制到 src/views/Playground.vue，只补对象/数组绑定。',
    scaffold: {
      label: 'Playground.vue',
      lang: 'vue',
      source: `<template>
  <div class="card">
    <!-- TODO 1：error 为真时加 is-error -->
    <p class="status" :class="">状态：{{ ok ? '正常' : '异常' }}</p>

    <!-- TODO 2：主题用数组绑定，同时保留 base 类 -->
    <div class="box" :class="">内容</div>

    <!-- TODO 3：用对象绑定宽度，单位是 px -->
    <div class="bar" :style=""></div>

    <button @click="ok = !ok">切换状态</button>
    <button @click="theme = theme === 'light' ? 'dark' : 'light'">切换主题</button>
  </div>
</template>

<script>
export default {
  name: 'PracticeStyle',
  data() {
    return { ok: true, theme: 'light', progress: 40 }
  }
}
</script>

<style scoped>
.status { padding: 8px; }
.status.is-error { color: #a23b2a; background: #fdecea; }
.box { padding: 16px; border: 1px solid #ccd8ce; }
.box.dark { background: #1d2b24; color: #fff; }
.bar { height: 8px; background: #1f6f43; }
</style>`
    },
    steps: [
      '用对象语法给 status 绑定 is-error。',
      '用数组语法给 box 同时绑定 light/dark 主题。',
      '用对象语法把 bar 的宽度改成 progress%。'
    ],
    checks: [
      '切换状态时 is-error 跟着增减',
      '切换主题后 base 类和主题类同时存在',
      '进度条宽度随 progress 变化，样式带 px 单位'
    ],
    answer: `<p class="status" :class="{ 'is-error': !ok }">...</p>
<div class="box" :class="['box-theme', theme]">...</div>
<div class="bar" :style="{ width: progress + 'px' }"></div>`
  },

  reactivity: {
    title: '补上新增/删除属性的响应式写法',
    focus: '复制到 src/views/Playground.vue，只改两个方法。',
    scaffold: {
      label: 'Playground.vue',
      lang: 'vue',
      source: `<template>
  <div class="card">
    <p>姓名：{{ profile.name }}</p>
    <p>手机：{{ profile.phone || '未填写' }}</p>
    <p>标签：{{ profile.tags.join('、') }}</p>
    <button @click="addPhone">新增手机号</button>
    <button @click="removeTags">删除标签</button>
  </div>
</template>

<script>
export default {
  name: 'PracticeReactivity',
  data() {
    return {
      profile: { name: '小明', tags: ['新生'] }
    }
  },
  methods: {
    addPhone() {
      // TODO 1：用 this.$set 新增 phone，直接赋值不会触发更新
    },
    removeTags() {
      // TODO 2：用 this.$delete 删除 tags
    }
  }
}
</script>`
    },
    steps: [
      '在 addPhone 里用 $set 新增一个手机号。',
      '在 removeTags 里用 $delete 删除 tags。',
      '先试着直接 this.profile.phone = ...，确认页面不更新，再改回 $set。'
    ],
    checks: [
      '点击新增后页面立即出现手机号',
      '删除 tags 后模板不再报错，标签为空时显示合理',
      '能解释为什么普通新增属性不会触发视图更新'
    ],
    answer: `this.$set(this.profile, 'phone', '13800000000')
this.$delete(this.profile, 'tags')`
  },

  computed: {
    title: '让总价和数量都由计算属性得出',
    focus: '复制到 src/views/Playground.vue，只补 computed 和模板输出。',
    scaffold: {
      label: 'Playground.vue',
      lang: 'vue',
      source: `<template>
  <div class="card">
    <ul>
      <li v-for="item in cart" :key="item.id">
        {{ item.name }} × {{ item.qty }} = {{ item.price * item.qty }} 元
      </li>
    </ul>
    <p>合计：{{ total }} 元</p>
    <p>件数：{{ count }}</p>
    <button @click="cart[0].qty += 1">第一件加一</button>
  </div>
</template>

<script>
export default {
  name: 'PracticeComputed',
  data() {
    return {
      cart: [
        { id: 1, name: '笔记本', price: 12, qty: 2 },
        { id: 2, name: '中性笔', price: 3, qty: 5 }
      ]
    }
  },
  computed: {
    total() {
      // TODO 1：用 reduce 累加 price * qty
      return 0
    },
    count() {
      // TODO 2：累加 qty
      return 0
    }
  }
}
</script>`
    },
    steps: [
      '补全 total 和 count，模板只调用计算属性。',
      '点击加一，确认两个值一起更新。',
      '把 count 改成 methods，观察模板调用差异并说明为什么仍用 computed。'
    ],
    checks: [
      '合计与件数都来自计算属性，没有在模板里手算',
      '修改任意 qty 后两个值同步变化',
      '能说清 computed 的缓存依赖'
    ],
    answer: `total() { return this.cart.reduce((sum, item) => sum + item.price * item.qty, 0) }
count() { return this.cart.reduce((sum, item) => sum + item.qty, 0) }`
  },

  watch: {
    title: '用侦听器拼接全名并处理副作用',
    focus: '复制到 src/views/Playground.vue，只补两个 watch。',
    scaffold: {
      label: 'Playground.vue',
      lang: 'vue',
      source: `<template>
  <div class="card">
    <input v-model="firstName" placeholder="名" />
    <input v-model="lastName" placeholder="姓" />
    <p>全名：{{ fullName }}</p>
    <p>最近一次变化：{{ lastChange }}</p>
  </div>
</template>

<script>
export default {
  name: 'PracticeWatch',
  data() {
    return { firstName: '三', lastName: '张', fullName: '张三', lastChange: '' }
  },
  watch: {
    firstName: {
      // TODO 1：immediate 为 true，回调里同步 fullName
      handler(value) {}
    },
    lastName: {
      // TODO 2：普通 watch，更新 fullName 和 lastChange
      handler(value) {}
    }
  }
}
</script>`
    },
    steps: [
      '给 firstName 加 immediate: true，并补 handler。',
      '补 lastName 的 handler，让全名和最近变化都更新。',
      '把 firstName 改成输入很长时停止更新，体验 immediate 的初始调用。'
    ],
    checks: [
      '页面首次渲染全名就是正确值',
      '改任一输入框，全名和“最近一次变化”同步更新',
      '能说明 immediate 与普通 watch 的区别'
    ],
    answer: `firstName: {
  immediate: true,
  handler(value) { this.fullName = value + this.lastName }
},
lastName: {
  handler(value) {
    this.fullName = this.firstName + value
    this.lastChange = '姓改为 ' + value
  }
}`
  },

  components: {
    title: '先写子组件的 props，再补父级用法',
    focus: '把模板保存为 src/components/PriceTag.vue；父级用法见步骤。',
    scaffold: {
      label: 'PriceTag.vue',
      lang: 'vue',
      source: `<template>
  <span class="price">
    <!-- TODO 1：显示 currency + amount -->
    <strong></strong>
    <small v-if="discount">已优惠 {{ discount }} 元</small>
  </span>
</template>

<script>
export default {
  name: 'PriceTag',
  props: {
    // TODO 2：amount 必须是 Number 且必填
    amount: {},
    // TODO 3：currency 默认 '元'，discount 默认 0
    currency: {},
    discount: {}
  }
}
</script>`
    },
    steps: [
      '补全 props 的类型、必填和默认值，以及模板输出。',
      '在 Playground.vue 里引入 PriceTag，并传 :amount="99" currency="元" :discount="10"。',
      '故意传字符串金额，查看 Vue 的 prop 类型警告。'
    ],
    checks: [
      '父级传入金额、币种、优惠后子组件正确显示',
      '传字符串金额时控制台出现类型警告',
      '子组件不直接修改 amount，保持单向数据流'
    ],
    answer: `<strong>{{ currency }}{{ amount }}</strong>
props: {
  amount: { type: Number, required: true },
  currency: { type: String, default: '元' },
  discount: { type: Number, default: 0 }
}`
  },

  events: {
    title: '让子组件用事件把值交回父级',
    focus: '把模板保存为 src/components/QuantityStepper.vue；父级用法见步骤。',
    scaffold: {
      label: 'QuantityStepper.vue',
      lang: 'vue',
      source: `<template>
  <div class="stepper">
    <button @click="change(-1)">-</button>
    <span>{{ value }}</span>
    <button @click="change(1)">+</button>
  </div>
</template>

<script>
export default {
  name: 'QuantityStepper',
  props: {
    value: { type: Number, default: 1 },
    min: { type: Number, default: 1 },
    max: { type: Number, default: 9 }
  },
  methods: {
    change(delta) {
      // TODO 1：计算 next，做上下限判断
      // TODO 2：不要直接改 value，emit 一个 input 事件
    }
  }
}
</script>`
    },
    steps: [
      '补全 change 的上下限判断和 $emit("input", next)。',
      '在 Playground 里用 `<QuantityStepper v-model="qty" />`，并显示 qty。',
      '把 max 改成 3，确认超过上限时不再变化。'
    ],
    checks: [
      '点击加减，父级 qty 跟着变化',
      '达到 min/max 后按钮不会越界',
      '子组件没有直接修改 value prop'
    ],
    answer: `const next = Math.min(this.max, Math.max(this.min, this.value + delta))
this.$emit('input', next)`
  },

  slots: {
    title: '给面板补上默认插槽和具名插槽',
    focus: '把模板保存为 src/components/PanelCard.vue，再在 Playground 里使用。',
    scaffold: {
      label: 'PanelCard.vue',
      lang: 'vue',
      source: `<template>
  <section class="panel">
    <header class="panel-head">
      <!-- TODO 1：渲染具名插槽 title；没有内容时显示“未命名” -->
      <slot name="title"></slot>
    </header>
    <div class="panel-body">
      <!-- TODO 2：渲染默认插槽；没有内容时显示占位文案 -->
      <slot></slot>
    </div>
  </section>
</template>

<script>
export default {
  name: 'PanelCard'
}
</script>`
    },
    steps: [
      '在 Playground 引入 PanelCard，用 `<template #title>` 和默认内容填入。',
      '给两个插槽都补 fallback 内容，再测试不传插槽的情况。',
      '把标题插槽改成作用域插槽，向父级暴露一个 status。'
    ],
    checks: [
      '传入标题和正文时显示正确位置',
      '不传插槽时不出现空白，显示 fallback',
      '能解释“父级决定结构，子级决定位置”'
    ],
    answer: `<slot name="title">未命名</slot>
<slot>暂无内容</slot>`
  },

  lifecycle: {
    title: '在 mounted 和 nextTick 里操作 DOM',
    focus: '复制到 src/views/Playground.vue，只补生命周期和 DOM 读取。',
    scaffold: {
      label: 'Playground.vue',
      lang: 'vue',
      source: `<template>
  <div class="card">
    <p ref="tip">等待聚焦</p>
    <input ref="input" placeholder="挂载后自动聚焦" />
    <button @click="show = !show">切换提示</button>
  </div>
</template>

<script>
export default {
  name: 'PracticeLifecycle',
  data() {
    return { show: true }
  },
  mounted() {
    // TODO 1：读取 this.$refs.input，并调用 focus()
  },
  methods: {
    updateTip() {
      // TODO 2：先修改数据，再在 this.$nextTick 里读取新的 DOM
    }
  }
}
</script>`
    },
    steps: [
      '在 mounted 里让输入框自动聚焦。',
      '补 updateTip：改 show 后，用 $nextTick 读取 tip 的文本。',
      '把 focus 直接写在 mounted 第一行，观察 ref 是否已存在。'
    ],
    checks: [
      '页面首次渲染后输入框自动聚焦',
      '改数据后能在 $nextTick 里读到更新后的文本',
      '能解释 mounted 和 nextTick 的时机差别'
    ],
    answer: `mounted() { this.$refs.input.focus() }
updateTip() {
  this.show = !this.show
  this.$nextTick(() => { console.log(this.$refs.tip.textContent) })
}`
  },

  reuse: {
    title: '把复用逻辑拆成指令、过滤器和混入',
    focus: '复制到 src/views/Playground.vue，只补指令和混入。',
    scaffold: {
      label: 'Playground.vue',
      lang: 'vue',
      source: `<template>
  <div class="card">
    <input v-focus placeholder="自动聚焦" />
    <p>{{ 12.6 | money }}</p>
    <button @click="log('点击了复用按钮')">记录点击</button>
  </div>
</template>

<script>
// TODO 1：定义 focus 指令，inserted 时调用 el.focus()
const focus = {}

// TODO 2：定义 logMixin，提供 log 方法并打印组件名
const logMixin = {}

export default {
  name: 'PracticeReuse',
  directives: { focus },
  mixins: [logMixin],
  filters: {
    money(value) {
      // TODO 3：保留两位小数并加“元”
      return value
    }
  }
}
</script>`
    },
    steps: [
      '补 focus 指令，并注册到 directives。',
      '补 logMixin 的 log 方法，页面点击可打印。',
      '补 money 过滤器，让 12.6 显示为 12.60 元。'
    ],
    checks: [
      '输入框自动聚焦，且指令可复用到其他组件',
      '点击按钮时混入方法正常执行',
      '过滤器输出固定两位小数'
    ],
    answer: `const focus = { inserted(el) { el.focus() } }
const logMixin = { methods: { log(text) { console.log(this.$options.name, text) } } }
money(value) { return Number(value).toFixed(2) + ' 元' }`
  },

  'vuex-core': {
    title: '补完一个最小的 Vuex 单向数据流',
    focus: '按标题把模板拆到 src/store/index.js；补 mutation、action、getter。',
    scaffold: {
      label: 'store.js',
      lang: 'js',
      source: `import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    count: 0
  },
  getters: {
    double(state) {
      // TODO 1：返回两倍 count
      return 0
    }
  },
  mutations: {
    // TODO 2：补一个 ADD mutation，接收 amount
  },
  actions: {
    // TODO 3：补 addAsync，延迟 300ms 后 commit ADD
  }
})`
    },
    steps: [
      '补 double getter 和 ADD mutation。',
      '补 addAsync action，并在 Playground 里 dispatch。',
      '用 mapState/mapGetters/mapActions 改写组件里的调用。'
    ],
    checks: [
      '点击异步按钮 300ms 后 count 增加',
      'double 始终等于 count 的两倍',
      '组件不直接修改 state，只 commit/dispatch'
    ],
    answer: `double(state) { return state.count * 2 }
ADD(state, amount) { state.count += amount }
async addAsync({ commit }, amount) {
  await new Promise((resolve) => setTimeout(resolve, 300))
  commit('ADD', amount)
}`
  },

  'vuex-modules': {
    title: '补一个带命名空间的 Vuex 模块',
    focus: '按标题保存为 src/store/modules/notes.js，再注册到根 store。',
    scaffold: {
      label: 'notes.js',
      lang: 'js',
      source: `export default {
  namespaced: true,
  state: () => ({
    keyword: '',
    notes: []
  }),
  getters: {
    filtered(state) {
      // TODO 1：按 keyword 过滤 notes
      return state.notes
    }
  },
  mutations: {
    // TODO 2：ADD_NOTE 接收 note 并 push
    // TODO 3：SET_KEYWORD 接收 keyword
  },
  actions: {
    addNote({ commit }, text) {
      // TODO 4：生成 id 后 commit ADD_NOTE
    }
  }
}`
    },
    steps: [
      '补 filtered getter、ADD_NOTE/SET_KEYWORD mutation。',
      '补 addNote action，id 用 Date.now() 生成。',
      '在根 store 注册 notes，并用命名空间调用。'
    ],
    checks: [
      '新增便签后列表立即出现，id 唯一',
      '关键词筛选只影响当前模块',
      '组件通过 dispatch("notes/addNote") 修改数据'
    ],
    answer: `filtered(state) {
  return state.notes.filter((note) => note.text.includes(state.keyword))
},
ADD_NOTE(state, note) { state.notes.push(note) },
SET_KEYWORD(state, keyword) { state.keyword = keyword },
addNote({ commit }, text) {
  commit('ADD_NOTE', { id: Date.now(), text })
}`
  },

  'router-basics': {
    title: '补全动态参数和 query 路由',
    focus: '按标题保存为 src/router.js；再在 Playground 里用 router-link 验证。',
    scaffold: {
      label: 'router.js',
      lang: 'js',
      source: `import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

export default new VueRouter({
  mode: 'history',
  routes: [
    { path: '/', component: { template: '<p>首页</p>' } },
    // TODO 1：补 /users/:id，props: true
    // TODO 2：补 /users 的嵌套子路由 /users/:id/posts
    // TODO 3：补 404 通配路由
  ]
})`
    },
    steps: [
      '补动态路由 /users/:id，并开启 props。',
      '补嵌套路由和 404 通配路由。',
      '在 Playground 里用 router-link 跳转，读取 $route.params 和 $route.query。'
    ],
    checks: [
      '访问 /users/42 时组件通过 props 收到 id',
      '嵌套路由能显示在父级 router-view 内',
      '未知地址进入 404，而不是空白页'
    ],
    answer: `{ path: '/users/:id', component: User, props: true },
{ path: '/users/:id/posts', component: Posts },
{ path: '*', component: NotFound }`
  },

  'router-guards': {
    title: '补一个会安全回跳的全局守卫',
    focus: '按标题保存为 src/router.js；这是模拟，不需要真实登录后端。',
    scaffold: {
      label: 'router.js',
      lang: 'js',
      source: `import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

const routes = [
  { path: '/', component: { template: '<p>首页</p>' } },
  { path: '/practice', component: { template: '<p>练习页</p>' } },
  {
    path: '/private',
    component: { template: '<p>受保护内容</p>' },
    meta: { requiresAuth: true }
  },
  { path: '*', component: { template: '<p>404</p>' } }
]

const router = new VueRouter({ mode: 'history', routes })

router.beforeEach((to, from, next) => {
  // TODO 1：判断 to.matched 里是否有 requiresAuth
  // TODO 2：未登录时 next({ path: '/login', query: { redirect: to.fullPath } })
  // TODO 3：只接受站内 redirect，避免开放重定向
  next()
})

export default router`
    },
    steps: [
      '补 requiresAuth 判断和登录拦截。',
      '模拟登录后，从 query.redirect 安全回跳。',
      '把 redirect 改成 https://evil.example，确认回退到 /practice。'
    ],
    checks: [
      '未登录访问 /private 会跳到登录页并带 redirect',
      '站内 redirect 恢复原地址，外站地址被丢弃',
      '公开页面不会被守卫误拦截'
    ],
    answer: `const needAuth = to.matched.some((record) => record.meta.requiresAuth)
if (needAuth && !loggedIn) {
  next({ path: '/login', query: { redirect: to.fullPath } })
  return
}
next()`
  }
}
