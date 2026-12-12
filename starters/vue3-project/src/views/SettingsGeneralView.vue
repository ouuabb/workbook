<script setup>
/**
 * SettingsGeneralView.vue —— 通用设置（外观 + 请求策略）
 *
 * 1. 本文件教什么
 *    表单控件与 store 双向绑定的三种写法：单选按钮直接写 store、数字输入用可写 computed 做单位换算、
 *    以及用 watchEffect 维护一段「当前策略」文案。
 * 2. 这些 API 的最小用法
 *    computed({ get: () => ms / 1000, set: (s) => update({ timeoutMs: s * 1000 }) })
 *    watchEffect(() => { text.value = `${store.timeoutMs} / ${store.historyLimit}` })
 * 3. 本文件在数据流里起什么作用
 *    设置 store 是唯一来源：它把值写进 localStorage，也把主题写到 <html data-theme>；
 *    本页不保存任何本地设置，改一个控件就等于改 store。
 * 4. 常见错误
 *    - 把主题只存在本地 ref 里，切页面后主题丢失（实际要写 store）。
 *    - 可写 computed 的 set 里直接改计算值，导致输入框内容来回跳。
 * 5. 相关文件
 *    ../stores/settings.js（update/reset/hydrate）、../stores/index.js（持久化插件）、SettingsView.vue
 * 6. 阅读顺序
 *    先看两个可写 computed 的 get/set，再看下面 watchEffect 的依赖收集。
 */

//
// 【十、练习补充】
// 1. 历史条数旁显示当前占用。
// 2. 超时选择预设值。


//
// 【七、设置为什么保存即生效】
// 1. 设置项都是全局偏好，没有多步表单。
// 2. 修改立即写入 store 并持久化。
// 3. 主题与密度立即反映到界面。
// 4. 超时与历史上限在下次发送时生效。
// 5. 重置按钮恢复到默认值，同样两步确认。
//
// 【八、输入约束】
// 1. 超时是毫秒数，限制在合理区间。
// 2. 历史上限是一千到一万之间的整数。
// 3. 非法输入回退到默认值，而不是报错阻塞。
// 4. 数字输入统一用 number 类型。
//
// 【九、练习】
// 1. 增加「请求自动保存」开关。
// 2. 设置项支持搜索。
// 3. 主题支持跟随系统。

// ────────────────────────────────────────────────────────────
// 本文件精读（续）：通用设置
// 设置页最容易写得又长又乱，关键是「一个设置项 = 一个控件 + 一句解释」
// ────────────────────────────────────────────────────────────
//
// 【九、主题切换的实现细节】
// 1. 主题值只有两个：'light' | 'dark'，存 string，不存布尔。
//    为什么？未来加 'auto' 只需要扩枚举，不用改结构。
// 2. 切换时做两件事：写 store、设置 document.documentElement.dataset.theme。
// 3. 为什么用 dataset 而不是 class？
//   dataset 就是 data-* 属性，CSS 里 [data-theme] 选择器最直接。
// 4. 初始挂载时 App.vue 会读一次 store 并应用，避免刷新闪白。
// 5. 切换后立即生效，不需要刷新页面。
//
// 【十、密度切换】
// 1. 密度同样走 dataset：data-density='compact' | 'comfortable'。
// 2. CSS 只改 --gap 与行高，不缩放字号。
// 3. 为什么密度不改字号？缩小字号牺牲可读性，专业工具也不这么做。
//
// 【十一、数值边界】
// 1. 超时范围 1–120 秒，秒转毫秒在读写器里完成。
// 2. 历史上限范围 10–1000 条。
// 3. 为什么要在 set 里夹取？
//   输入框允许用户输入任意值，边界必须由代码兜底。
// 4. 夹取用 Math.min/Math.max，不用正则校验，简单可靠。
//
// 【十二、watchEffect 的使用位置】
// 1. lastChangeAt 在设置变化时更新，用 watchEffect 自动收集依赖。
// 2. 为什么不用 watch([a,b,c])？依赖会越来越多，watchEffect 更省心。
// 3. 注意：watchEffect 里不要写设置，否则会自触发。
//
// 【十三、恢复默认】
// 1. restoreDefaults 调 settings.reset()，把四个值恢复初始。
// 2. 然后重新应用主题与密度的 data 属性。
// 3. 为什么不用删除 localStorage？reset 会写默认值，语义更明确。
//
// 【十四、练习（补）】
// 1. 给「恢复默认」加二次确认。
// 2. 增加「降低动效」开关，写入 data-motion。
// 3. 观察主题切换时刷新页面是否保持。
//
// ────────────────────────────────────────────────────────────

// ────────────────────────────────────────────────────────────
// 本文件精读：设置 - 通用
// 主题、密度、超时、历史上限：都是影响全局行为的偏好
// ────────────────────────────────────────────────────────────
//
// 【一、职责】
// 1. 修改偏好并即时生效（主题/密度立即写 data 属性）。
// 2. 数值型设置做边界夹取，防止用户输入 0 或超大值。
// 3. 提供「恢复默认」入口。
//
// 【二、状态与派生】
// - settings：useSettingsStore 实例。
// - timeoutSeconds：computed 读写器。
//   get：store.timeoutMs / 1000，取整到秒。
//   set：夹取到 [1, 120] 秒后写回 store。
//   为什么做读写器？输入框 v-model 只能绑数字，
//   而 store 存的是毫秒，单位换算集中在一处。
// - historyLimitInput：同样的读写器，历史条数限制。
// - strategy：computed，根据当前超时与历史条数给出建议文案。
//   为什么用 computed？策略文案依赖两个设置值，
//   任一变化都要重算，模板里只读结果。
// - lastChangeAt：最近一次修改的时间字符串。
//   用 watchEffect 在设置变化时更新——
//   watchEffect 自动收集依赖，不用逐个列。
//
// 【三、函数】
// - applyTheme(theme)：写 store + 在 #app 上切 data-theme。
//   为什么同时做两件事？store 是事实来源，
//   data 属性是 CSS 的开关，两者必须同步。
// - applyDensity(density)：同上，切 data-density。
// - restoreDefaults()：settings.reset()，然后把 data 属性复位。
//   只 reset store 不够，DOM 上的属性也要跟着回默认。
//
// 【四、模板】
// 1. 主题选择：两个按钮（浅色/深色），当前主题高亮。
// 2. 密度选择：舒适/紧凑。
// 3. 超时设置：数字输入 + 秒单位提示。
// 4. 历史上限：数字输入 + 说明（超出会截断最旧记录）。
// 5. 保存策略：只读提示区，展示 strategy 文案。
// 6. 恢复默认：危险度较低的按钮，放在底部。
//
// 【五、样式】
// - 设置项用 label + 控件两列布局，窄屏堆叠。
// - 选中的主题按钮加边框高亮。
//
// 【六、反例】
// 反例一：输入框 v-model 直接绑 store.timeoutMs
//   问题：用户输入 1 会得到 1ms，请求必定超时。
// 反例二：切换主题只改 store 不改 DOM
//   问题：样式不会变，因为 CSS 依据 data-theme。
// 反例三：watchEffect 里写设置
//   问题：自触发循环更新；这里只读不写。
// 反例四：恢复默认只 reset store
//   问题：data 属性残留，主题不一致。
//
// 【七、练习】
// 1. 增加「跟随系统主题」选项（prefers-color-scheme）。
// 2. 给超时输入加滑动条。
// 3. 把 strategy 文案改成根据历史上限计算的最大占用估算。
//
// ────────────────────────────────────────────────────────────

import { computed, ref, watchEffect } from 'vue'
import AppButton from '@/components/AppButton.vue'
import AppInput from '@/components/AppInput.vue'
import AppPanel from '@/components/AppPanel.vue'
import { useToast } from '@/composables/useToast'
import { useSettingsStore } from '@/stores/settings'

const settings = useSettingsStore()
const { push } = useToast()

/**
 * @impl VUE3-3.1.4 这里实现了可写 computed 的 get / set：输入框里填的是「秒」，store 里存的是
 * 「毫秒」，用一个 computed 做双向换算——get 把毫秒读成秒，set 把用户输入的秒写回毫秒。
 * 关键点：set 必须去更新源数据（settings.update），不能「改计算值本身」，
 * 否则下一次 get 又按旧毫秒算回来，输入框会自己跳回去。
 */
const timeoutSeconds = computed({
  get: () => {
    const ms = Number(settings.timeoutMs) || 0
    // 0 表示「不设超时」，原样返回 0，避免除出 0.x 秒。
    return ms === 0 ? 0 : Math.round(ms / 1000)
  },
  set: (seconds) => {
    const next = Number(seconds)
    settings.update({ timeoutMs: Number.isFinite(next) ? Math.max(next, 0) * 1000 : 10000 })
  },
})

/**
 * 历史保留条数同样用可写 computed 包一层：store.update() 会把非法值夹到 1–500，
 * 所以「用户输入什么」和「store 里最终是什么」可能不同，读回来的永远是真值。
 */
const historyLimitInput = computed({
  get: () => settings.historyLimit,
  set: (value) => settings.update({ historyLimit: value }),
})

function applyTheme(theme) {
  settings.update({ theme })
}

function applyDensity(density) {
  settings.update({ density })
}

function restoreDefaults() {
  settings.reset()
  push('已恢复默认设置', 'info')
}

// computed 负责「算出一个值给模板读」：只有依赖，不产生副作用。
const strategy = computed(() => {
  const timeout = settings.timeoutMs === 0 ? '不设超时' : `超时 ${settings.timeoutMs} ms`
  const themeName = settings.theme === 'dark' ? '深色主题' : '浅色主题'
  return `${timeout} · 历史最多保留 ${settings.historyLimit} 条 · ${themeName}`
})

/**
 * @impl VUE3-4.2.1 这里实现了 watchEffect：建立时立即执行一次，并自动收集回调里读到的响应式依赖
 * （timeoutMs、historyLimit、theme 被读到时即登记），其中任何一个变化都会让回调重跑，
 * 不需要像 watch 那样手写依赖源。它只做副作用（记录时间）不产出值，
 * 产出值的工作交给上面的 computed——这正是两者的分工。
 */
const lastChangeAt = ref('')
watchEffect(() => {
  // 读一遍依赖，确保 timeoutMs / historyLimit / theme 变化时都能触发。
  void settings.timeoutMs
  void settings.historyLimit
  void settings.theme
  lastChangeAt.value = new Date().toLocaleTimeString()
})
</script>

<template>
  <div class="settings-general">
    <AppPanel title="外观" subtitle="主题会立即生效，并写进 localStorage">
      <div class="option-row">
        <span class="option-row__label">主题</span>
        <label class="option">
          <input type="radio" name="theme" value="light" :checked="settings.theme === 'light'" @change="applyTheme('light')" />
          <span>浅色</span>
        </label>
        <label class="option">
          <input type="radio" name="theme" value="dark" :checked="settings.theme === 'dark'" @change="applyTheme('dark')" />
          <span>深色</span>
        </label>
      </div>

      <div class="option-row">
        <span class="option-row__label">密度</span>
        <label class="option">
          <input
            type="radio"
            name="density"
            value="comfortable"
            :checked="settings.density === 'comfortable'"
            @change="applyDensity('comfortable')"
          />
          <span>舒适</span>
        </label>
        <label class="option">
          <input
            type="radio"
            name="density"
            value="compact"
            :checked="settings.density === 'compact'"
            @change="applyDensity('compact')"
          />
          <span>紧凑</span>
        </label>
      </div>
    </AppPanel>

    <AppPanel title="请求策略" subtitle="超时与历史条数会同时影响请求发送与历史记录">
      <div class="field-grid">
        <label class="field">
          <span class="field__label">超时（秒，填 0 表示不设超时）</span>
          <AppInput v-model="timeoutSeconds" type="number" placeholder="10" />
        </label>
        <label class="field">
          <span class="field__label">历史最多保留（1–500 条）</span>
          <AppInput v-model="historyLimitInput" type="number" placeholder="50" />
        </label>
      </div>

      <p class="strategy">当前策略：{{ strategy }}</p>
      <p class="strategy strategy--muted">watchEffect 最近一次响应设置变化：{{ lastChangeAt }}</p>

      <div class="actions">
        <AppButton variant="ghost" @click="restoreDefaults">恢复默认</AppButton>
      </div>
    </AppPanel>
  </div>
</template>

<style scoped>
.settings-general {
  display: grid;
  gap: 16px;
}

.option-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 0;
}

.option-row + .option-row {
  border-top: 1px dashed var(--line);
}

.option-row__label {
  width: 60px;
  color: var(--muted);
  font-size: 13px;
}

.option {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  cursor: pointer;
}

.field-grid {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.field {
  display: grid;
  gap: 6px;
}

.field__label {
  font-size: 12px;
  color: var(--muted);
}

.strategy {
  margin: 14px 0 0;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--surface-2);
  font-size: 13px;
  color: var(--muted);
}

.strategy--muted {
  margin-top: 8px;
  font-size: 12px;
  background: transparent;
  padding: 0;
}

.actions {
  margin-top: 14px;
  display: flex;
  gap: 8px;
}
</style>
