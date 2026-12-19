import Vue from 'vue'

export const bus = new Vue()

export function notify(message, type = 'info') {
  bus.$emit('toast', { message, type, at: Date.now() })
}
