function createBus() {
  const handlers = new Map()
  return {
    on(event, handler) {
      if (!handlers.has(event)) handlers.set(event, new Set())
      handlers.get(event).add(handler)
    },
    off(event, handler) {
      handlers.get(event)?.delete(handler)
    },
    emit(event, payload) {
      for (const handler of [...(handlers.get(event) ?? [])]) {
        handler(payload)
      }
    },
  }
}

export const bus = createBus()
