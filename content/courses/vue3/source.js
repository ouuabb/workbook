import { readFileSync } from 'node:fs'

/**
 * 读取一份原始练习源码。
 *
 * 文件放在 content/courses/vue3/source/ 下，只用于构建静态页；
 * 构建时直接读取文本，注释原样进入代码块，避免手工复制时丢失。
 */
export const readSource = (file) =>
  readFileSync(new URL(`./source/${file}`, import.meta.url), 'utf8').replace(/\s+$/, '')
