function abortError() {
  const error = new Error('请求已取消')
  error.name = 'AbortError'
  return error
}

export function request(label, delay, signal) {
  return new Promise((resolve, reject) => {
    if (signal && signal.aborted) {
      reject(abortError())
      return
    }
    const timer = setTimeout(() => resolve('结果：' + label), delay)
    if (signal) {
      signal.addEventListener(
        'abort',
        () => {
          clearTimeout(timer)
          reject(abortError())
        },
        { once: true }
      )
    }
  })
}
