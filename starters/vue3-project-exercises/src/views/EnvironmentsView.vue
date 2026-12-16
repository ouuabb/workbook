<script setup>
// [专项卡] 先读专项卡 VUE3-11.3.2、VUE3-11.5.2、VUE3-12.6.2。
/**
 * EnvironmentsView.vue —— 环境与变量页
 *
 * 1. 本文件教什么
 *    一个「列表 + 编辑区」页面：select/按钮切换激活项，编辑区始终操作「当前激活环境」；
 *    同时演示 watch 回调的 new/old 参数，以及自定义事件名的 kebab-case 写法。
 * 2. 这些 API 的最小用法
 *    store.setActive(id); watch(() => store.activeId, (next, prev) => ...)
 *    <Child :model-value="x" @update:model-value="fn" />
 * 3. 本文件在数据流里起什么作用
 *    变量存在 environments store 里；请求页与 runner 发送前都会读它做 {{变量}} 替换，
 *    所以这里改一个值，下一次发送就会用新值（已经发出去的响应不会被改写）。
 * 4. 常见错误
 *    - 模板里写 @update:modelValue（驼峰），事件永远收不到。
 *    - 编辑变量时直接替换整个环境对象，导致 active 引用失效。
 * 5. 相关文件
 *    ../stores/environments.js、../components/KeyValueEditor.vue、../api/http.js 的 interpolateVariables
 * 6. 阅读顺序
 *    先看「变量编辑」面板，再看切换环境时的 watch 提示。
 */

//
// 【十七、验收自查】
// 1. 新建环境后自动成为当前环境。
// 2. 修改变量后立即持久化。
// 3. 切换环境，顶栏名称同步变化。
// 4. 变量在请求 URL 中被替换。
// 5. 删除最后一个环境被阻止。


//
// 【十六、小结】
// 1. 环境是发送链路的输入之一。
// 2. 切换环境不改请求，只改变量来源。
// 3. 变量编辑器复用通用组件。
// 4. 编辑即时生效，因此没有保存按钮。
// 5. 至少一个环境是硬约束。


//
// 【十三、状态清单】
// 1. environments.list：全部环境。
// 2. environments.activeId：当前环境。
// 3. draftName：当前环境的名称草稿。
// 4. pendingRemove：删除环境的两步确认。
// 5. newName：新建环境输入框。
// 6. 变量编辑直接写 store。
//
// 【十四、模板复盘】
// 1. 左侧环境列表，右侧变量编辑。
// 2. 每个环境可切换、重命名、删除。
// 3. 变量区用 KeyValueEditor。
// 4. 顶部提示当前环境与变量数量。
// 5. 底部说明替换规则。
//
// 【十五、练习】
// 1. 环境名重复时提示。
// 2. 删除环境前导出其变量。
// 3. 变量行拖动排序。


//
// 【七、为什么环境用「列表 + activeId」】
// 1. 环境数量通常个位数，列表足够。
// 2. activeId 指向列表中的某一项，切换只是改一个字符串。
// 3. 请求发送时读 activeId 拿到变量表。
// 4. 删掉当前环境时要自动切到剩余的第一个。
// 5. 至少保留一个环境，避免发送时没有变量可用。
//
// 【八、变量行的交互】
// 1. 每行有启用勾选、键、值、删除按钮。
// 2. 停用行不参与替换，但保留在编辑器里方便恢复。
// 3. 新增行默认启用、键值都为空。
// 4. 空键的行在替换时被跳过。
// 5. 重复键后者覆盖前者，这一点要在提示里写清楚。
//
// 【九、编辑为什么即时生效】
// 1. 环境变量属于全局配置，没有「草稿」概念。
// 2. 修改后立即写入 store 并持久化。
// 3. 好处：切到请求页马上能用到新变量。
// 4. 代价：没有撤销，改错只能手动改回。
// 5. 集合信息之所以有草稿，是因为表单较大、误改概率高。
//
// 【十、变量替换的边界】
// 1. 只替换 {名字} 这种花括号形式，大小写敏感。
// 2. 变量值里再写 {baseUrl} 不会递归展开。
// 3. 未定义的变量保持原样，便于发现拼写错误。
// 4. URL 编码由使用方决定，本页不做处理。
// 5. 替换发生在发送前，历史记录里保存的是展开后的 URL。
//
// 【十一、命名建议】
// 1. 用 baseUrl、token、userId 这类语义化名字。
// 2. 不要用空格或花括号作为键名。
// 3. 环境名用「开发 / 测试 / 生产」等可读词。
// 4. 不要把密钥写进演示环境。
//
// 【十二、练习】
// 1. 变量值支持默认值语法 {token:-dev}。
// 2. 环境支持复制一份。
// 3. 未使用变量提示。
// 4. 导出环境为 .env 文本。
// 5. 发送时高亮未解析的变量。

// ────────────────────────────────────────────────────────────
// 延伸阅读：环境变量替换的边界条件
// 替换规则越简单越好，复杂规则会让「看到的就是发出去的」失效
// ────────────────────────────────────────────────────────────
//
// 【一、语法】
// 1. 变量写作 {{name}}，双花括号。
// 2. 只做一次替换，不递归展开。
// 3. 未定义的变量保持原样，方便发现拼写错误。
// 4. 为什么保持原样？替换成空串会静默发出错误 URL。
// 5. 变量名区分大小写。
// 6. 变量值里可以含斜杠与查询串。
//
// 【二、替换发生在哪一步】
// 1. 先替换变量，再拼 baseUrl，最后拼查询参数。
// 2. 所以变量可以出现在路径段里。
// 3. 如果先拼再替换，变量名里的斜杠会破坏 URL。
// 4. 预览与实际发送共用同一个函数。
//
// 【三、优先级】
// 1. 当前环境决定变量值。
// 2. 同一环境内同名变量以最后一条为准。
// 3. 未启用的变量不参与替换。
// 4. 空值变量视为已定义（替换成空串）。
//
// 【四、环境切换】
// 1. 切换只改变量来源，不改请求本身。
// 2. 切换后未发送的草稿不会自动重发。
// 3. 已发送历史不会因切换而改写。
// 4. 当前环境不持久化时刷新会回到默认。
//
// 【五、命名建议】
// 1. 用 camelCase：baseUrl、apiToken、userId。
// 2. 不要用中文或空格，URL 里不好读。
// 3. 区分 dev/staging/prod 用环境名，不用变量名前缀。
// 4. baseUrl 不要以斜杠结尾。
//
// 【六、常见错误】
// 1. 写成 {baseUrl}（单花括号）不会替换。
// 2. baseUrl 末尾斜杠 + 路径开头斜杠 = //。
// 3. 变量名拼错却以为替换成功。
// 4. 把令牌写进示例并导出分享。
// 5. 删除最后一个环境，应用没有活动环境。
//
// 【七、密钥管理】
// 1. 本项目把变量存在 localStorage，不加密。
// 2. 演示环境不要用真实生产令牌。
// 3. 导出前清空敏感值。
// 4. 团队协作应使用服务端密钥管理。
//
// 【八、练习】
// 1. 增加「只读环境」开关。
// 2. 支持变量默认值语法 {{name | default}}。
// 3. 给未定义变量高亮提示。
// 4. 从 .env 文本导入变量。
//
// ────────────────────────────────────────────────────────────

// ────────────────────────────────────────────────────────────
// 本文件精读：环境变量页
// 同一套请求在不同环境（本地/测试/线上）跑，靠的就是变量替换
// ────────────────────────────────────────────────────────────
//
// 【一、页面职责】
// 1. 管理「环境」：每个环境是一组 key/value 变量。
// 2. 切换当前环境（activeId），所有页面发送请求时都会用它做替换。
// 3. 编辑当前环境的变量表，支持启停单个变量。
//
// 【二、状态】
// - environments：store 实例，暴露 list/activeId/active/variables。
// - newEnvName：新建环境输入框。
// - pendingRemove：待删除环境 id（两步确认）。
// - previewUrl：用当前环境插值 {{baseUrl}}/users 的结果，
//   让用户直接看到替换效果。
// - sampleUrl、variableHint：模板要展示的示例字符串。
//   为什么存成常量？模板里写 '{{baseUrl}}/users'
//   会被 Vue 编译器当成插值，必须转义或用变量传入。
//   这里选择变量 + HTML 实体（见模板注释）。
// - watch(activeId)：切换环境后当前变量表随之切换，
//   需要清掉待删除状态，避免误删别的环境。
//
// 【三、函数】
// - addEnvironment()：trim 名称 → store.addEnvironment(name)
//   → 自动切到新环境 → 清空输入。
//   为什么新建后立即切换？用户下一步几乎一定是配变量。
// - removeEnvironment(id)：两步确认；
//   store 在只剩一个环境时返回 false（至少要保留一个），
//   页面据此 toast 提示。
// - renameEnvironment(id, event)：从输入框事件取新名字，
//   trim 后调用 store.renameEnvironment；
//   为什么监听事件而不是 v-model？重命名是低频操作，
//   用 change/enter 触发更省事，也避免每敲一个字就写存储。
// - onVariablesChange(rows)：KeyValueEditor 的 update:modelValue 回调；
//   把整张变量表交给 store.setVariables(envId, rows)。
//   注意模板里必须写 @update:model-value（kebab-case），
//   因为 HTML 属性名不区分大小写。
//
// 【四、模板】
// 1. 页头：说明当前环境与总数。
// 2. 新建环境表单：输入 + 按钮。
// 3. 环境列表：每个环境一张卡，显示名称、变量数、是否当前。
//    正在编辑的环境高亮，点击卡片切换 activeId。
// 4. 删除按钮：两步确认；只剩一个环境时禁用。
// 5. 变量编辑器：KeyValueEditor 双向绑定当前环境 variables。
// 6. 插值预览：展示 {{baseUrl}}/users 替换后的真实 URL。
//    previewUrl 是 computed，变量一改就跟着变。
//
// 【五、为什么变量要做插值演示】
// 1. 用户常常写了 {{baseUrl}} 却不知道替换是否生效。
// 2. 展示「模板 → 实际 URL」的对照，比文档更直接。
// 3. 预览用的是同一套 interpolate 函数，所见即所发。
//
// 【六、样式】
// 1. 环境卡列表在桌面横向排列，窄屏纵向堆叠。
// 2. 当前环境加左侧色条，弱化但明确。
// 3. 预览区用等宽字体，URL 一目了然。
//
// 【七、反例】
// 反例一：在模板里直接写 '{{baseUrl}}/users' 当文本
//   问题：会被当作插值解析，甚至编译报错；
//   正解：用变量传入 + HTML 实体展示。
// 反例二：变量值里再写变量名
//   问题：interpolate 只做一层替换，不会递归展开。
// 反例三：删除环境前不判断剩余数量
//   问题：删空了就没有活动环境，发送时变量全空。
// 反例四：每敲一个字符就写 localStorage
//   问题：频繁序列化整张表；编辑器本身只在行变化时提交。
//
// 【八、练习】
// 1. 给变量加「敏感值」开关，展示时打码。
// 2. 支持从 .env 文本批量导入变量。
// 3. 预览区支持输入任意模板实时渲染。
// 4. 删除环境后观察 activeId 的落点。
//
// ────────────────────────────────────────────────────────────

import { computed, ref, watch } from 'vue'
import AppButton from '@/components/AppButton.vue'
import AppInput from '@/components/AppInput.vue'
import AppPanel from '@/components/AppPanel.vue'
import EmptyState from '@/components/EmptyState.vue'
import KeyValueEditor from '@/components/KeyValueEditor.vue'
import { useToast } from '@/composables/useToast'
import { useEnvironmentsStore } from '@/stores/environments'

const environments = useEnvironmentsStore()
const { push } = useToast()

const newEnvName = ref('')
const pendingRemove = ref('')

// 用当前激活环境的变量做一次替换演示：输入 {{baseUrl}} 时能看到最终会长成什么样
const previewUrl = computed(() => environments.interpolate('{{baseUrl}}/users'))

// 模板里不能直接写 {{baseUrl}}：它会先被当成插值语法解析，所以示例文本放在脚本里。
const sampleUrl = '{{baseUrl}}/users'
const variableHint = '{{变量名}}'

// TODO [阶段 7 · 环境变量] @todo VUE3-4.1.3
// 目标：切换环境时用 watch 的 (next, prev) 两个参数提示「从 A 切到了 B」
// 输入：environments.activeId（字符串）与 environments.list
// 输出：切换后用 nameOf(next) / nameOf(prev) 拼出提示文案
// 验收：从 dev 切到 prod，页面出现「环境已切换：dev → prod」；同一环境重复赋值不提示
// 提示：回调第二个参数是旧值；文案要读切换后的 name，用 id 反查而不是读 active
// 占位实现：切换环境不提示（只切换变量来源，页面功能不受影响）。

// 事件名的大小写规则见模板上的 TODO（VUE3-7.2.3）：子组件 emits 里是 update:modelValue，
// 模板里必须写 @update:model-value。这个处理函数接住整个数组，交给 store 落到当前激活环境。
function onVariablesChange(rows) {
  const id = environments.activeId
  if (!id) return
  environments.setVariables(id, rows)
}

function addEnvironment() {
  const name = newEnvName.value.trim()
  if (!name) {
    push('先给环境起个名字', 'warn')
    return
  }
  const created = environments.addEnvironment(name)
  newEnvName.value = ''
  environments.setActive(created.id)
  push(`已创建环境「${created.name}」`, 'ok')
}

function removeEnvironment(id) {
  if (pendingRemove.value !== id) {
    pendingRemove.value = id
    return
  }
  const ok = environments.removeEnvironment(id)
  pendingRemove.value = ''
  push(ok ? '环境已删除' : '至少要保留一个环境', ok ? 'warn' : 'error')
}

function renameEnvironment(id, event) {
  const name = String(event?.target?.value ?? '').trim()
  if (!name) return
  environments.renameEnvironment(id, name)
  push('环境名已更新', 'ok')
}
</script>

<template>
  <div class="environments">
    <header class="page-head">
      <div>
        <h1 class="page-head__title">环境</h1>
        <p class="page-head__hint">
          当前激活：<strong>{{ environments.active?.name || '无' }}</strong> ·
          URL 里的双花括号占位符（形如 <code>&#123;&#123;变量名&#125;&#125;</code>）会在发送前替换成这里的值
        </p>
      </div>
      <div class="page-head__actions">
        <form class="add-env" @submit.prevent="addEnvironment">
          <AppInput v-model="newEnvName" placeholder="新环境名称" />
          <AppButton type="submit" variant="ghost">新建环境</AppButton>
        </form>
      </div>
    </header>

    <section class="env-list">
      <article
        v-for="environment in environments.list"
        :key="environment.id"
        class="env-card"
        :class="{ 'is-active': environment.id === environments.activeId }"
      >
        <div class="env-card__head">
          <span class="env-card__dot" aria-hidden="true"></span>
          <AppInput
            :model-value="environment.name"
            class="env-card__name"
            @enter="renameEnvironment(environment.id, $event)"
          />
          <span v-if="environment.id === environments.activeId" class="env-card__badge">激活中</span>
        </div>
        <p class="env-card__meta">{{ environment.variables.length }} 个变量 · 回车可重命名</p>
        <div class="env-card__actions">
          <AppButton
            v-if="environment.id !== environments.activeId"
            variant="quiet"
            size="sm"
            @click="environments.setActive(environment.id)"
          >
            设为激活
          </AppButton>
          <AppButton
            v-if="pendingRemove !== environment.id"
            variant="quiet"
            size="sm"
            :disabled="environments.list.length <= 1"
            @click="removeEnvironment(environment.id)"
          >
            删除
          </AppButton>
          <template v-else>
            <AppButton variant="danger" size="sm" @click="removeEnvironment(environment.id)">确认删除</AppButton>
            <AppButton variant="quiet" size="sm" @click="pendingRemove = ''">取消</AppButton>
          </template>
        </div>
      </article>
    </section>

    <AppPanel
      title="变量编辑"
      :subtitle="`正在编辑「${environments.active?.name || '无环境'}」，下一次发送立即生效`"
    >
      <EmptyState
        v-if="environments.hasNoVariables()"
        title="当前环境还没有变量"
        hint="例如 key 填 baseUrl、value 填 http://localhost:5173，然后在请求 URL 里写 {{baseUrl}}/users"
      />
      <!-- TODO [阶段 7 · 环境变量] @todo VUE3-7.2.3
           目标：让 KeyValueEditor 的变量改动真正回传（事件名大小写正确）
           输入：子组件 emits 里声明的 update:modelValue、以及它 emit 出的整张变量表
           输出：@update:model-value="onVariablesChange" 能收到事件并写入 store
           验收：在变量表里改一个值，previewUrl 立刻变化、刷新后仍在
           提示：SFC 模板里事件名保持声明时的大小写，但为了和 HTML 习惯一致，统一写 kebab-case 的 @update:model-value
           占位实现：这里故意监听一个不存在的 @change 事件，变量表改动永远回传不到 store。 -->
      <KeyValueEditor
        :model-value="environments.active?.variables ?? []"
        add-label="加一个变量"
        @change="onVariablesChange"
      />
    </AppPanel>

    <AppPanel title="替换预览" subtitle="发送前，URL 会先经过这一步">
      <p class="preview">
        <code>&#123;&#123;baseUrl&#125;&#125;/users</code>
        <span>→</span>
        <code class="preview__result">{{ previewUrl }}</code>
      </p>
      <p class="preview__hint">
        变量名找不到时保持原样并在响应里体现（不会静默替换成空串），方便排查拼写错误。
      </p>
    </AppPanel>
  </div>
</template>

<style scoped>
.environments {
  display: grid;
  gap: 16px;
}

.page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.page-head__title {
  margin: 0;
  font-size: 24px;
}

.page-head__hint {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 13px;
}

.page-head__actions {
  display: flex;
  gap: 8px;
}

.add-env {
  display: grid;
  grid-template-columns: minmax(160px, 1fr) auto;
  gap: 8px;
}

.env-list {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
}

.env-card {
  padding: 14px 16px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
}

.env-card.is-active {
  border-color: var(--primary);
  box-shadow: inset 0 0 0 1px var(--primary-soft);
}

.env-card__head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.env-card__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--line);
  flex: none;
}

.env-card.is-active .env-card__dot {
  background: var(--primary);
}

.env-card__name {
  min-width: 0;
}

.env-card__badge {
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 11px;
  flex: none;
}

.env-card__meta {
  margin: 8px 0 12px;
  font-size: 12px;
  color: var(--muted);
}

.env-card__actions {
  display: flex;
  gap: 8px;
}

.preview {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 13px;
  flex-wrap: wrap;
}

.preview code {
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--surface-2);
}

.preview__result {
  color: var(--primary);
}

.preview__hint {
  margin: 10px 0 0;
  font-size: 12px;
  color: var(--muted);
}
</style>
