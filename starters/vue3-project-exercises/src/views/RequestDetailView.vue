<script setup>
/**
 * RequestDetailView.vue —— 请求编辑 + 发送页
 *
 * 1. 本文件教什么
 *    组合式 API 在「有状态的编辑器」里的完整形态：ref 里放对象、deep watch 做脏标记、
 *    监听 getter 形式的源来响应路由切换、stop() 控制 watcher 生命周期、模板 ref 调子组件方法。
 * 2. 这些 API 的最小用法
 *    const draft = ref({ url: '' }); draft.value.url = 'x'
 *    watch(draft, cb, { deep: true }); const stop = watch(...); stop()
 *    const panel = ref(null); panel.value.scrollToTop()   // 子组件 defineExpose 过
 * 3. 本文件在数据流里起什么作用
 *    URL → requestId → store 里取出请求 → 复制成 draft（编辑草稿）→ 用户改 → 保存写回 store；
 *    发送时把 draft 交给 runner，响应面板与历史都由 runner 负责，页面只做展示与提示。
 * 4. 常见错误
 *    - 直接拿 store 里的 request 对象双向绑定，一输入就污染全局状态，且无法「撤销」。
 *    - deep watch 里再去改 draft，导致自身无限触发；保存时应先 stop()。
 *    - 用 $parent / $refs 链式访问子组件内部状态，组件边界会变得不可维护。
 * 5. 相关文件
 *    ../composables/useRequestRunner.js、../components/ResponsePanel.vue、../stores/collections.js
 * 6. 阅读顺序
 *    draft → createDirtyWatcher → save → submit，最后看模板里左右两栏的布局。
 */

//
// 【十五、验收自查】
// 1. 修改字段后点保存，返回列表能看到新值。
// 2. 点发送，历史页出现一条记录。
// 3. 点取消，按钮恢复可点且不写历史。
// 4. 生成的 curl 复制到终端能跑通。
// 5. 刷新页面后请求仍在。


//
// 【十三、页面结构复盘】
// 1. 顶部：面包屑、标题、保存/发送按钮。
// 2. 中部：请求方法、URL、头部、参数、请求体。
// 3. 下部：响应面板。
// 4. 底部：curl 预览。
// 5. 每个区块一个面板，滚动顺序与使用顺序一致。
//
// 【十四、学习路径】
// 1. 先看 send()，理解发送涉及哪些数据。
// 2. 再看 history 写入，理解调试记录从哪来。
// 3. 最后看模板，理解每块表单绑定到哪个字段。


//
// 【八、草稿同步策略】
// 1. 进入页面时把请求复制进 draft。
// 2. 修改草稿不写 store，直到用户点保存。
// 3. 这样发送前可以随意试，不污染集合。
// 4. 保存后 store 更新，列表页随之变化。
// 5. URL 里的 id 失效时显示空状态并给出返回链接。
//
// 【九、发送链路】
// 1. 校验 URL 非空。
// 2. 调 runner.send，内部做变量替换、拼 URL、发 fetch。
// 3. 成功/失败都写入历史。
// 4. 结果交给 ResponsePanel 展示。
// 5. 取消按钮调用 runner.cancel，AbortError 不提示为失败。
//
// 【十、curl 生成】
// 1. 把方法、URL、头、体拼成一条命令。
// 2. 单引号包裹，内部单引号转义。
// 3. 复制到剪贴板并 toast。
// 4. 生成前同样做变量替换。
// 5. 只生成不执行，防止误操作。
//
// 【十一、响应查看】
// 1. body / headers 两个标签。
// 2. JSON 自动格式化，失败则原样展示。
// 3. 折行开关服务于长行。
// 4. 显示状态码、耗时、体积。
// 5. loading 时按钮禁用，避免重复发送。
//
// 【十二、练习】
// 1. 请求体支持表单格式。
// 2. 保存发送历史为示例。
// 3. 快捷键发送。
// 4. 响应体搜索。
// 5. 从历史一键填充。

// ────────────────────────────────────────────────────────────
// 延伸阅读：调试台背后的 HTTP 常识
// 页面里的每个控件都对应协议里的一个概念，理解概念才知道为什么这样设计
// ────────────────────────────────────────────────────────────
//
// 【一、方法与语义】
// 1. GET 只取数据，不应带请求体。
// 2. POST 提交数据，通常有请求体。
// 3. PUT 整体替换资源，PATCH 部分更新。
// 4. DELETE 删除资源，一般无请求体。
// 5. HEAD 与 GET 相同但不返回正文。
// 6. OPTIONS 用于预检请求（CORS 场景）。
// 7. 本项目用 BODYLESS_METHODS 判断是否忽略 body。
// 8. 方法选择器只影响发送，不改变已保存的数据。
//
// 【二、URL 的组成】
// 1. 协议、主机、端口、路径、查询串、片段。
// 2. 查询串是键值对数组，本项目按下标顺序拼接。
// 3. 值需要 encodeURIComponent，否则 & 与 = 会破坏结构。
// 4. 片段（#）不会发给服务器，本项目不提供入口。
// 5. 相对路径会拼上集合的 baseUrl。
// 6. 绝对路径（http:// 开头）直接使用，不拼 baseUrl。
// 7. 末尾斜杠要小心，避免出现 //。
//
// 【三、请求头】
// 1. Content-Type 描述请求体格式。
// 2. application/json 表示 JSON。
// 3. application/x-www-form-urlencoded 是表单编码。
// 4. text/plain 是纯文本。
// 5. Accept 表示期望的响应类型。
// 6. Authorization 放凭据，本项目不做默认注入。
// 7. 自定义头以 X- 开头是历史习惯，并非强制。
// 8. 浏览器会拦截部分头（如 Host），写了也会被忽略。
//
// 【四、请求体类型】
// 1. none：没有请求体。
// 2. json：本项目只设置 Content-Type，不校验 JSON。
// 3. text：原样发送字符串。
// 4. form：按表单编码发送键值对。
// 5. 为什么不做 JSON 校验？调试台允许发坏数据，方便观察后端报错。
// 6. 发送前是否格式化只影响可读性，不影响语义。
//
// 【五、状态码家族】
// 1. 2xx：成功。200 通常带正文，204 无正文。
// 2. 3xx：重定向。浏览器一般自动跟随。
// 3. 4xx：客户端错误。400 参数错、401 未认证、403 无权限、404 不存在、429 限流。
// 4. 5xx：服务端错误。500 未捕获异常、502 网关错误、503 不可用、504 超时。
// 5. 本项目把 2xx 视为 ok，其余都算失败。
// 6. 失败仍然展示正文，因为错误详情通常在里面。
//
// 【六、响应头】
// 1. content-type：决定正文怎么解析。
// 2. content-length：字节数，可能缺失。
// 3. cache-control：缓存策略。
// 4. access-control-*：CORS 相关，跨域时重点看。
// 5. set-cookie：浏览器会处理，前端通常读不到。
// 6. 本项目把响应头转成键值数组展示。
//
// 【七、超时与取消的区别】
// 1. 超时是「等到不耐烦」，请求可能仍在服务端执行。
// 2. 取消是用户主动放弃，浏览器会断开连接。
// 3. 两者都通过 AbortController 触发。
// 4. 错误文案要区分：超时说「超时」，取消说「已取消」。
// 5. 只有超时才值得重试；取消通常不重试。
//
// 【八、cURL 的作用】
// 1. 把浏览器里的请求原样搬到终端复现。
// 2. -X 指定方法，-H 指定头，-d 指定请求体。
// 3. 复制出来的命令可贴进文档、脚本、工单。
// 4. 注意：命令里可能包含敏感头，分享前先删。
// 5. 本项目只复制最近一次真实发送的参数。
//
// 【九、CORS 入门】
// 1. 浏览器限制跨域读取响应。
// 2. 服务端用 access-control-allow-origin 放行。
// 3. 非简单请求会先发 OPTIONS 预检。
// 4. 预检失败时控制台报错，但请求可能已经到达服务端。
// 5. 这就是「Postman 能通、页面报错」的常见原因。
//
// 【十、安全提醒】
// 1. 不要把生产凭据存进示例数据。
// 2. 复制 cURL 前检查 Authorization。
// 3. 导出文件包含全部头，分享前过滤。
// 4. 本地存储不加密，敏感数据不要长期留在浏览器。
// 5. 请求日志不要记录令牌。
//
// 【十一、练习】
// 1. 用 204 响应观察正文区域的展示。
// 2. 故意发一个坏 JSON，看后端错误如何呈现。
// 3. 把同一请求在终端用 cURL 复现一次。
// 4. 用 httpbin 的 /status/500 观察失败态。
//
// ────────────────────────────────────────────────────────────

// ────────────────────────────────────────────────────────────
// 本文件精读：请求详情 / 调试台
// 一份草稿（draft）在左，一次真实请求（runner）在右，中间是「保存」与「发送」两件事
// ────────────────────────────────────────────────────────────
//
// 【一、页面在数据流里的位置】
// 1. 路由参数 collectionId / requestId 是唯一入口，页面靠它们从 store 取数据。
// 2. 取到请求后复制成 draft，用户编辑 draft，点「保存草稿」才写回 store。
// 3. 点「发送」把 draft 交给 useRequestRunner，网络细节在 src/api/http.js，
//    历史写入在 useRequestRunner 内部，本页只负责展示结果与 toast。
// 4. 为什么编辑不直接改 store？
//    用户改错了要能「还原」；草稿层就是撤销的基础，也避免每次按键都写存储。
//
// 【二、按代码顺序读一遍】
// （1）route / router / collections / pushToast 四个 setup 级常量。
//   - useRoute 拿参数，useRouter 做跳转，两者都要在 setup 里调用。
//   - useToast 返回 push 方法，重命名成 pushToast 避免和数组 push 混淆。
// （2）collectionId：computed(() => String(route.params.collectionId ?? ''))。
//   - 为什么要 String()？params 可能是 undefined、可能是数组（重复参数）。
//   - 空字符串兜底让后续 byId('') 直接返回 undefined，不用到处判空。
// （3）collection：computed(() => collections.byId(collectionId.value) ?? null)。
//   - byId 内部查的是 store 的响应式数组，集合被删后这里自动变 null。
//   - ?? null 把 undefined 统一成 null，模板 v-if 判断更直观。
// （4）requestId：同 collectionId 的写法。
// （5）request：computed(() => collection.value?.requests.find(...) ?? null)。
//   - 这里没有用 store 的 findRequest，因为已经拿到 collection，直接查更快。
//   - 注意 find 的回调里比较 item.id === requestId.value，两者都是字符串。
//   - 请求不存在时返回 null，模板底部走 EmptyState 兜底。
// （6）cloneRows(rows)：map 成新对象，逐行浅拷贝。
//   - 字符串字段是值拷贝，所以完全独立；如果以后某行出现嵌套对象，
//     这里要改成深拷贝，否则草稿仍和 store 共享引用。
// （7）createDraft(source)：把请求归一化成草稿。
//   - 每个字段都给了默认值，所以 source 为 null 时也能返回可用草稿。
//   - headers/params 走 cloneRows，保证草稿与 store 是两份数组。
//   - 为什么单独抽函数？初始化、还原、路由切换三处都要用同一份逻辑。
// （8）draft = ref(createDraft(request.value))。
//   - ref 里放对象时，JavaScript 侧要写 draft.value.url，模板里自动解包。
//   - 整体替换（revert/切路由）用 draft.value = ...；
//     局部修改用 draft.value.url = ...，两种方式都能触发更新。
// （9）tab / wrap：纯视图状态。
//   - tab 决定响应面板显示正文还是响应头；wrap 决定正文是否折行。
//   - 它们不参与保存，刷新后回到默认值，这是刻意的。
// （10）runner = useRequestRunner({ preview: () => ({ url, baseUrl, params }) })。
//   - preview 是一个 getter，runner 内部会在草稿变化时重算「实际 URL」。
//   - 传 params 是因为查询参数会影响最终地址。
//   - 为什么把 preview 作为参数传入？页面比 runner 更清楚「什么算一次发送」。
// （11）解构返回的 12 个绑定。
//   - loading/error/result：一次发送的三个可见状态。
//   - urlPreview/staleReason：预览地址与「结果已过期」提示。
//   - lastCurl：上一次发送对应的 cURL 命令。
//   - send/cancel/reset：发起、取消、清空结果。
//   - 解构后每个都是独立 ref，模板里直接用名字，不用写 runner.xxx。
// （12）dirty + createDirtyWatcher()。
//   - dirty 是布尔 ref，表示「草稿与已保存数据不一致」。
//   - watcher 用 watch(draft, cb, { deep: true }) 监听对象内部字段。
//   - 回调只把 dirty 置 true，不做任何数据同步，单向且不会自触发。
//   - 返回的停止函数存在 stopDirtyWatch，保存/还原/切路由时先停再重建。
// （13）watch(() => route.params.requestId, ...)。
//   - 源是 getter，只有切到另一条请求才触发，改草稿不会触发。
//   - 回调里依次：停旧 watcher → 重建草稿 → 复位 dirty → 重建 watcher → 清结果。
//   - 为什么不用 onMounted？同一组件实例被复用，路由参数变化不会重新挂载。
// （14）panelRef + watch(result, ..., { flush: 'post' })。
//   - 新结果到来后把响应面板滚回顶部，否则用户看到的是上一次的滚动位置。
//   - flush: 'post' 保证 DOM 已更新，滚动高度是新内容的高度。
// （15）save() / revert()。
//   - save 把整份草稿作为 patch 交给 updateRequest；成功后重建草稿并复位 dirty。
//   - revert 丢弃草稿改动，用 createDraft(request.value) 重新生成。
//   - 两者都在最前面停 watcher，否则这次「程序性赋值」会被判成用户编辑。
// （16）pendingDelete + removeRequest()。
//   - 第一次点击只把 pendingDelete 置 true，模板切换成「确认删除 / 取消」。
//   - 第二次点击才真正删，删完 toast 并 router.replace 回集合页。
//   - 为什么不用 router.push？返回历史里不该留下已删除请求的地址。
// （17）submit()。
//   - 先 trim 校验 URL，空值直接 toast 返回，不发请求。
//   - 组 payload 时只挑 runner 需要的字段，不把 name 之类的展示字段传进去。
//   - 第二个参数是 meta，包含 baseUrl、requestId、requestName，用于历史记录。
//   - 拿到返回值后按 ok 分支 toast：成功报状态码，失败优先用归一化后的 error 文案。
//   - 为什么发送前不强制保存？试运行是调试台的核心，不落盘也要能发。
// （18）copyCurl()。
//   - lastCurl 为空时直接 return，按钮本身在模板里也禁用。
//   - navigator.clipboard 在非安全上下文可能被拒绝，用 try/catch 兜底提示。
//
// 【三、模板区块】
// 1. 根元素 v-if="collection && request"：数据缺失时整块不渲染。
// 2. header：面包屑链接 → 标题 + 未保存徽章 → 实际请求地址 → 操作按钮组。
// 3. 操作组：还原、保存（无改动时禁用）、删除（两步确认后变两个按钮）。
// 4. request-grid 左栏四块面板：
//    - 请求面板：方法下拉 + URL 输入 + 发送/取消按钮；
//      AppInput 的 @enter 让回车也能发送。
//    - 查询参数面板：KeyValueEditor v-model 绑 draft.params。
//    - 请求头面板：KeyValueEditor v-model 绑 draft.headers。
//    - 请求体面板：右上角下拉切 bodyType，textarea 绑 draft.body；
//      bodyType 为 none 时 textarea 禁用。
// 5. 左栏还有三处提示：脏提示、网络错误、过期提示，各自独立 v-if。
// 6. 右栏 aside：ResponsePanel 通过 ref 暴露滚动方法，
//    v-model:tab / v-model:wrap 双向绑定视图状态，
//    meta 插槽里放「复制 cURL」按钮与历史链接。
// 7. 底部 EmptyState：区分「请求不存在」与「集合不存在」两种文案。
//
// 【四、样式】
// 1. .request-detail 用 grid + gap 16px，页头与两栏都靠 gap 分隔。
// 2. .page-head 是 flex 两端对齐：左边标题，右边操作按钮。
// 3. .url-row 是一行栅格：方法选择器固定宽，URL 输入自适应，按钮固定宽。
// 4. .body-input 用等宽字体，方便对齐 JSON。
// 5. 窄屏下 .request-grid 变单列，先表单后结果。
// 6. .hint / .error / .stale 三种提示用不同颜色，但字号一致。
//
// 【五、常见错误（对应真实代码）】
// 1. 把 v-model 直接绑到 request.value.url。
//    问题：输入即写 store，还原按钮失效，并发请求可能读到半改状态。
// 2. createDirtyWatcher 忘了 deep: true。
//    问题：draft 的引用没变，watcher 永远不触发，dirty 一直是 false。
// 3. 在 save() 里先赋值再造 watcher（顺序反了）。
//    问题：draft.value = createDraft(...) 会被旧 watcher 捕获，dirty 重新变 true。
// 4. 路由切换 watcher 里忘记 reset()。
//    问题：新请求还没发，右栏还显示上一条请求的结果。
// 5. watch(result) 用默认 flush。
//    问题：回调在 DOM 更新前执行，scrollToTop 被新内容高度覆盖。
// 6. submit 里自己 try/catch fetch。
//    问题：runner 已把超时、取消、网络错误归一化，重复处理反而丢信息。
// 7. 删除用 router.push 而不是 replace。
//    问题：浏览器后退会回到已删除请求的地址。
//
// 【六、练习】
// 1. 给 URL 输入加实时校验，非法时禁用发送按钮。
// 2. 给「保存草稿」加 Ctrl/Cmd + S 快捷键。
// 3. 关闭页面前若 dirty 为 true，用 beforeunload 提醒。
// 4. 把 tab 状态同步到地址栏查询参数。
// 5. 给请求体面板加「格式化 JSON」按钮。
// 6. 观察 keep-alive 打开时草稿是否保留、watcher 是否会重复创建。
//
// 【七、与 Vue 2 的对照】
// 1. this.$route → useRoute() 返回的响应式 route 对象。
// 2. this.$refs.panel → ref(null) + 模板 ref，子组件需 defineExpose。
// 3. 对象新增字段的响应式问题在 Vue 3 已消失，但「整体替换 vs 局部修改」仍要分清。
// 4. 生命周期钩子不再是唯一组织方式，本页用 watch 代替 created/mounted 的同步逻辑。
//
// ────────────────────────────────────────────────────────────

import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
// [Router 专项] 先读专项卡 VUE3-11.6.1、VUE3-11.6.2、VUE3-11.4.3、VUE3-11.2.3。
// TODO：补 onBeforeRouteLeave，未保存草稿时拦截离开。
// 参考版实现可看 src/views/RequestDetailView.vue；验收见 docs/router-pinia-stages.md。
import AppButton from '@/components/AppButton.vue'
import AppInput from '@/components/AppInput.vue'
import AppPanel from '@/components/AppPanel.vue'
import EmptyState from '@/components/EmptyState.vue'
import KeyValueEditor from '@/components/KeyValueEditor.vue'
import ResponsePanel from '@/components/ResponsePanel.vue'
import { METHODS } from '@/api/http'
import { useRequestRunner } from '@/composables/useRequestRunner'
import { useToast } from '@/composables/useToast'
import { useCollectionsStore } from '@/stores/collections'

const route = useRoute()
const router = useRouter()
const collections = useCollectionsStore()
const { push: pushToast } = useToast()

const collectionId = computed(() => String(route.params.collectionId ?? ''))
const collection = computed(() => collections.byId(collectionId.value) ?? null)
const requestId = computed(() => String(route.params.requestId ?? ''))
const request = computed(
  () => collection.value?.requests.find((item) => item.id === requestId.value) ?? null,
)

/** 深拷贝 KV 行：草稿与 store 必须互不影响，否则「撤销」就失去意义。 */
function cloneRows(rows) {
  return (Array.isArray(rows) ? rows : []).map((row) => ({ ...row }))
}

/** 由一条请求生成编辑草稿；请求不存在时给一份可用的空草稿，模板用 v-if 兜底。 */
function createDraft(source) {
  return {
    name: source?.name ?? '',
    method: source?.method ?? 'GET',
    url: source?.url ?? '',
    bodyType: source?.bodyType ?? 'json',
    body: source?.body ?? '',
    headers: cloneRows(source?.headers),
    params: cloneRows(source?.params),
  }
}

// TODO [阶段 4 · 请求编辑与表单] @todo VUE3-2.1.4
// 目标：用 ref 承载对象草稿，让深层修改（params.push）与整体替换都能触发更新
// 输入：createDraft(request.value) 产生的一份普通对象
// 输出：draft 是 ref；draft.value.xxx 的修改能被模板感知，draft.value = {...} 也能被感知
// 验收：改标题/URL 后页面立刻更新；点「还原」后表单回到已保存的值；控制台里 draft.value 是对象
// 提示：ref 内部会用 reactive 包一层，所以深层修改也响应式；别把 draft 写成普通对象
// 占位实现：普通对象外壳（模板拿不到响应式，编辑后页面不更新），练习时改成 ref(createDraft(request.value))。
const draft = { value: createDraft(request.value) }

const tab = ref('body')
const wrap = ref(true)

const runner = useRequestRunner({
  // 预览与实际发送共用 prepareRequest，保证「看到的就是发出去的」
  preview: () => ({ url: draft.value.url, baseUrl: collection.value?.baseUrl ?? '', params: draft.value.params }),
})

// 解构出来的每一项都是顶层绑定，模板里会自动解包，不用写 .value
const { loading, error, result, urlPreview, staleReason, lastCurl, send, cancel, reset } = runner

const dirty = ref(false)

// TODO [阶段 4 · 请求编辑与表单] @todo VUE3-4.1.5
// 目标：监听草稿内部的字段修改（draft.value.url 这种），把 dirty 标记点亮
// 输入：draft（ref 包着的普通对象）
// 输出：任一字段被改后 dirty 变成 true，页面出现「未保存」提示
// 验收：改一下 URL 或加一行参数，页头出现「未保存」；刚进页面不动时没有该提示
// 提示：draft 的顶层引用不变，不加 { deep: true } 永远收不到回调
// 占位实现：返回一个空的停止函数，dirty 永远是 false。
function createDirtyWatcher() {
  return () => {}
}

// TODO [阶段 4 · 请求编辑与表单] @todo VUE3-4.1.6
// 目标：源写成 getter 的 watch，只在切换到另一条请求时重建草稿
// 输入：route.params.requestId
// 输出：参数变化时停掉旧 watcher、用新请求重新 createDraft、dirty 复位、调用 reset() 清空响应
// 验收：从 /requests/a 切到 /requests/b，表单换成 b 的内容、「未保存」熄灭、响应区清空；改 URL 不触发重建
// 提示：源写成 () => route.params.requestId；用 onMounted 不行——组件实例被复用，挂载只发生一次
// 占位实现：切换请求时不重建草稿（页面仍可打开，但内容不会跟着换）。
watch(
  () => route.params.requestId,
  () => {
    void requestId
  },
)

/**
 * 模板 ref 的姿势：父组件只调用子组件用 defineExpose 明确公开的方法（scrollToTop），
 * 不触碰它的内部状态，也不用 $refs / $parent 穿透；数据依然走 props 进、emit 出。
 */

/**
 * watcher 的停止与重建：保存时要把 draft 主动重置成 store 里的值，这次赋值不是用户编辑；
 * 如果不停掉 watcher，dirty 会立刻被重新点亮。停掉之后需要继续跟踪，就再建一个新的。
 */
function save() {
  if (!request.value) return
  stopDirtyWatch()
  collections.updateRequest(collectionId.value, requestId.value, { ...draft.value })
  draft.value = createDraft(request.value)
  dirty.value = false
  stopDirtyWatch = createDirtyWatcher()
  pushToast('草稿已保存', 'ok')
}

function revert() {
  stopDirtyWatch()
  draft.value = createDraft(request.value)
  dirty.value = false
  stopDirtyWatch = createDirtyWatcher()
  pushToast('已还原到上次保存的状态', 'warn')
}

const pendingDelete = ref(false)

function removeRequest() {
  if (!pendingDelete.value) {
    pendingDelete.value = true
    return
  }
  collections.removeRequest(collectionId.value, requestId.value)
  pushToast('请求已删除', 'warn')
  router.replace(`/collections/${collectionId.value}`)
}

async function submit() {
  if (!draft.value.url.trim()) {
    pushToast('先填一个 URL', 'warn')
    return
  }
  const response = await send(
    {
      method: draft.value.method,
      url: draft.value.url,
      headers: draft.value.headers,
      params: draft.value.params,
      body: draft.value.body,
      bodyType: draft.value.bodyType,
    },
    {
      baseUrl: collection.value?.baseUrl ?? '',
      requestId: requestId.value,
      requestName: draft.value.name || '未命名请求',
    },
  )
  if (!response) return
  if (response.ok) pushToast(`已完成，状态码 ${response.status}`, 'ok')
  else pushToast(response.error || '请求失败', 'error')
}

/**
 * @card VUE3-4.1.7 watch 的 flush 时机：默认 'pre' 在组件重新渲染前执行，那一刻新响应还没进 DOM；
 * 'post' 排在 DOM 更新之后，滚动位置才和新内容对得上（等价于每个发送点手写 nextTick，但只写一次）。
 */
// TODO [阶段 9 · 生命周期与清理] @todo VUE3-6.1.3
// 目标：响应到达后通过模板 ref 调用子组件的公开方法 scrollToTop()，把响应面板滚回顶部
// 输入：result（SendResult | null）、panelRef（子组件实例，挂载前为 null）
// 输出：新响应进 DOM 之后调用一次 panelRef.value?.scrollToTop()
// 验收：详情页发一次请求，响应面板滚动条回到顶部；没有响应时不报错
// 提示：实例只在挂载后才有，必须用可选链；DOM 还没更新时调用滚的是旧高度，注意 flush 时机
// 占位：这里先声明一个永远为 null 的引用（模板上的 ref="panelRef" 也留给你补），所以占位实现不会抛错。
const panelRef = ref(null)

watch(
  result,
  (next) => {
    if (!next) return
    void panelRef // 占位：练习时改成 panelRef.value?.scrollToTop()
  },
  { flush: 'post' },
)

async function copyCurl() {
  if (!lastCurl.value) return
  try {
    await navigator.clipboard.writeText(lastCurl.value)
    pushToast('cURL 已复制到剪贴板', 'ok')
  } catch {
    pushToast('浏览器拒绝了剪贴板权限，可手动选中 URL 复制', 'error')
  }
}
</script>

<template>
  <div v-if="collection && request" class="request-detail">
    <header class="page-head">
      <div>
        <RouterLink class="crumb" :to="`/collections/${collection.id}`">← {{ collection.name }}</RouterLink>
        <h1 class="page-head__title">
          {{ draft.name || '未命名请求' }}
          <span v-if="dirty" class="badge badge--warn">未保存</span>
        </h1>
        <p class="page-head__hint">
          实际请求：<code>{{ urlPreview }}</code>
        </p>
      </div>
      <div class="page-head__actions">
        <AppButton variant="quiet" @click="revert">还原</AppButton>
        <AppButton :disabled="!dirty" @click="save">保存草稿</AppButton>
        <AppButton v-if="!pendingDelete" variant="quiet" @click="pendingDelete = true">删除</AppButton>
        <template v-else>
          <AppButton variant="danger" @click="removeRequest">确认删除</AppButton>
          <AppButton variant="quiet" @click="pendingDelete = false">取消</AppButton>
        </template>
      </div>
    </header>

    <div class="request-grid">
      <div class="request-grid__left">
        <AppPanel title="请求" subtitle="Ctrl/⌘ + Enter 也可以发送">
          <div class="url-row">
            <select v-model="draft.method" class="url-row__method" aria-label="请求方法">
              <option v-for="method in METHODS" :key="method" :value="method">{{ method }}</option>
            </select>
            <AppInput
              v-model="draft.url"
              placeholder="/users 或 https://httpbin.org/get"
              @enter="submit"
            />
            <AppButton :busy="loading" :disabled="loading" @click="submit">
              {{ loading ? '发送中' : '发送' }}
            </AppButton>
            <AppButton v-if="loading" variant="danger" @click="cancel">取消</AppButton>
          </div>
          <p v-if="dirty" class="hint">草稿有改动，记得点右上角「保存草稿」，否则刷新就丢了。</p>
          <p v-if="error" class="error">{{ error }}</p>
          <p v-if="staleReason" class="stale">{{ staleReason }}</p>
        </AppPanel>

        <AppPanel title="查询参数" subtitle="发送时按顺序拼到 URL 后面，值为空的行会被跳过">
          <KeyValueEditor v-model="draft.params" add-label="加一个查询参数" />
        </AppPanel>

        <AppPanel title="请求头" subtitle="写了 Content-Type 就以你写的为准">
          <KeyValueEditor v-model="draft.headers" add-label="加一个请求头" />
        </AppPanel>

        <AppPanel title="请求体" subtitle="GET/HEAD 不会带 body；json 只影响 Content-Type，不做校验">
          <template #actions>
            <select v-model="draft.bodyType" class="body-type" aria-label="请求体类型">
              <option value="none">none</option>
              <option value="json">json</option>
              <option value="text">text</option>
              <option value="form">form</option>
            </select>
          </template>
          <textarea
            v-model="draft.body"
            class="body-input"
            :disabled="draft.bodyType === 'none'"
            spellcheck="false"
            placeholder='{"name": "vue"}'
          />
        </AppPanel>
      </div>

      <aside class="request-grid__right">
          <!-- TODO [阶段 8 · 组件通信] @todo VUE3-7.4.4
               目标：用模板 ref 拿到子组件实例，并且只调用它 defineExpose 出来的公开方法
               输入：子组件 <ResponsePanel>（内部已 defineExpose({ scrollToTop })）
               输出：父组件的 panelRef.value 指向子组件实例，可在需要时调 panelRef.value?.scrollToTop()
               验收：详情页发请求后响应面板回到顶部；控制台里 panelRef.value 能打印出组件实例
               提示：ref 属性写在模板上才是「模板 ref」；这里要写 ref="panelRef"；拿到的是组件实例，不是 DOM 元素 -->
        <ResponsePanel
          v-model:tab="tab"
          v-model:wrap="wrap"
          :result="result"
          :loading="loading"
          :error="error"
          :stale-reason="staleReason"
        >
          <template #meta>
            <AppButton variant="quiet" size="sm" :disabled="!lastCurl" @click="copyCurl">复制 cURL</AppButton>
            <RouterLink class="link-button link-button--quiet" to="/history">历史</RouterLink>
          </template>
        </ResponsePanel>
      </aside>
    </div>
  </div>

  <EmptyState
    v-else
    :title="collection ? '请求不存在' : '集合不存在'"
    hint="可能已经被删除，回集合里看看其它请求"
  >
    <RouterLink class="link-button" :to="collection ? `/collections/${collectionId}` : '/collections'">
      返回上一级
    </RouterLink>
  </EmptyState>
</template>

<style scoped>
.request-detail {
  display: grid;
  gap: 16px;
}

.page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.page-head__title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 6px 0 0;
  font-size: 22px;
}

.page-head__hint {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--muted);
}

.page-head__hint code {
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--surface-2);
  word-break: break-all;
}

.page-head__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.crumb {
  font-size: 12px;
  color: var(--muted);
  text-decoration: none;
}

.crumb:hover {
  color: var(--primary);
}

.badge {
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
}

.badge--warn {
  background: var(--warn-soft);
  color: var(--warn);
}

.request-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 16px;
  align-items: start;
}

.request-grid__left,
.request-grid__right {
  display: grid;
  gap: 14px;
  min-width: 0;
}

.url-row {
  display: grid;
  grid-template-columns: 100px minmax(0, 1fr) auto auto;
  gap: 8px;
}

.url-row__method,
.body-type {
  height: 34px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text);
}

.body-type {
  height: 28px;
  font-size: 12px;
}

.body-input {
  width: 100%;
  min-height: 150px;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface-2);
  color: var(--text);
  font-family: var(--mono);
  font-size: 12.5px;
  line-height: 1.55;
  resize: vertical;
}

.body-input:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.hint,
.error,
.stale {
  margin: 10px 0 0;
  font-size: 12px;
}

.hint {
  color: var(--muted);
}

.error {
  color: var(--danger);
}

.stale {
  color: var(--warn);
}

@media (max-width: 980px) {
  .request-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
