export async function readNdjson(response, onEvent) {
  if (!response.body) throw new Error('浏览器不支持流式响应')
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let result = null
  let failure = null

  const handleLine = (line) => {
    const trimmed = line.trim()
    if (!trimmed) return
    let event
    try {
      event = JSON.parse(trimmed)
    } catch {
      return
    }
    if (!event || typeof event !== 'object') return
    if (event.type === 'result') {
      result = event.result
      return
    }
    if (event.type === 'error') {
      failure = new Error(event.error || '讲解失败')
      return
    }
    onEvent(event)
  }

  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      let newline
      while ((newline = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, newline)
        buffer = buffer.slice(newline + 1)
        handleLine(line)
        if (failure) throw failure
        if (result) return result
      }
    }
    buffer += decoder.decode()
    if (buffer.trim()) handleLine(buffer)
    if (failure) throw failure
    if (!result) throw new Error('讲解没有返回结果')
    return result
  } finally {
    try {
      reader.releaseLock()
    } catch {
      // 已释放或流已关闭。
    }
  }
}
