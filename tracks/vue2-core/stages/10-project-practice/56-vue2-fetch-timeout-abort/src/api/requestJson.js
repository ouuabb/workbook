export async function requestJson(
  url,
  { method = 'GET', body, timeout = 30000, signal, fetchImpl = fetch } = {},
) {
  // TODO：按知识卡实现带超时的 JSON 请求
  // 1. 创建 AbortController 与 setTimeout 定时器，到点调用 controller.abort()
  // 2. 若外部传入了 signal，在其 abort 时同步中止 controller（{ once: true }）
  // 3. 用 fetchImpl(url, { method, headers, body, signal: controller.signal }) 发起请求
  //    有 body 时设置 Content-Type: application/json 并 JSON.stringify
  // 4. 读取文本，非空才 JSON.parse；response.ok 为 false 时抛出带 status 与 data 的错误
  // 5. 成功返回 { data, status, headers }；finally 中清理定时器与外部监听
  throw new Error('requestJson 待实现')
}
