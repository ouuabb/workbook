import { ref } from 'vue'

const messages = ref([])
let seq = 0

export function useNotice() {
  function push(text) {
    messages.value.push({ id: ++seq, text })
  }
  return { messages, push }
}
