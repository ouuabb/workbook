#!/usr/bin/env node
/**
 * scripts/preload.cjs —— 运行期兼容垫片（只在本机受限沙箱里需要）
 *
 * 背景：
 *   DSH 沙箱禁止任何带 stdio 管道的子进程（spawn EPERM），而 Vite 5 在 Windows
 *   启动时会调用 child_process.exec('net use') 探测网络驱动器。该调用没有
 *   try/catch，一旦同步抛出 EPERM 整个进程就退出。
 *
 * 做法：
 *   在加载 Vite 之前把 child_process.exec 包一层：捕获同步异常，改为异步回调
 *   一个 error。Vite 的回调里写的是 `if (error) return`，于是它会安静地退回
 *   fs.realpathSync，不影响构建正确性（本机没有网络驱动器，本来就走这条路）。
 *
 * 说明：
 *   这只是对宿主沙箱的适配，不参与教学；README「已知限制」里有记录。
 */

const childProcess = require('node:child_process')

const originalExec = childProcess.exec

function safeExec(command, options, callback) {
  // exec(command, callback) 与 exec(command, options, callback) 两种签名
  const cb = typeof options === 'function' ? options : callback
  const opts = typeof options === 'function' ? undefined : options

  try {
    return originalExec.call(childProcess, command, opts, cb)
  } catch (error) {
    if (typeof cb === 'function') {
      process.nextTick(() => cb(error, '', ''))
    }
    // 返回一个最小的 ChildProcess 形状，避免调用方立刻访问 .stdout/.on 报错
    return {
      stdin: null,
      stdout: null,
      stderr: null,
      killed: true,
      on() {
        return this
      },
      once() {
        return this
      },
      kill() {},
    }
  }
}

childProcess.exec = safeExec
