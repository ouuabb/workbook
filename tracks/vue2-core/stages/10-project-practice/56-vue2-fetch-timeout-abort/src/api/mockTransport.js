function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal && signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }
    const timer = setTimeout(resolve, ms)
    if (signal) {
      signal.addEventListener(
        'abort',
        () => {
          clearTimeout(timer)
          reject(new DOMException('Aborted', 'AbortError'))
        },
        { once: true },
      )
    }
  })
}

function makeResponse(status, data) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { 'content-type': 'application/json' },
    text: async () => JSON.stringify(data),
  }
}

export async function fastFetch(url, options = {}) {
  await delay(80, options.signal)
  return makeResponse(200, {
    ok: true,
    url,
    method: options.method || 'GET',
    contentType: (options.headers && options.headers['Content-Type']) || '',
  })
}

export async function notFoundFetch(url, options = {}) {
  await delay(80, options.signal)
  return makeResponse(404, { message: 'Not Found', url })
}

export async function slowFetch(url, options = {}) {
  await delay(3000, options.signal)
  return makeResponse(200, { delayed: true })
}
