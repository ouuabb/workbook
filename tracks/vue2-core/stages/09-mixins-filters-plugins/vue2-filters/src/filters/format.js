import Vue from 'vue'

export function formatDuration(ms) {
  // TODO 1：实现耗时格式化，规则见 README
  return String(ms)
}

export function formatBytes(bytes) {
  // TODO 2：实现字节大小格式化，规则见 README
  return String(bytes)
}

// TODO 3：用 Vue.filter 全局注册 formatDuration 与 formatBytes
