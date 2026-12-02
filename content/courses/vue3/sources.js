import { readdirSync } from 'node:fs'
import { readSource } from './source.js'

/**
 * 自动收集原始练习源码。
 *
 * 这些文件来自 inbox/Vue3/hello_vue3，只保留 src 下的 .vue/.ts 与入口 HTML。
 * 文件名改成 ASCII，代码和注释保持原样；页面里会按目录分组展示。
 */
const root = new URL('./source/', import.meta.url)

const groupNames = {
  communication: '组件通信',
  computed: 'computed',
  hooks: '自定义 hooks',
  lifecycle: '生命周期',
  pinia: 'Pinia',
  props: 'props',
  reactivity: '响应式',
  refs: '模板引用',
  router: '路由',
  setup: 'setup',
  types: 'TypeScript',
  utils: '工具',
  views: '路由视图'
}

const groupOrder = [
  '入口',
  'setup',
  '响应式',
  'computed',
  'watch',
  '生命周期',
  '模板引用',
  'TypeScript',
  'props',
  '自定义 hooks',
  '组件通信',
  '路由',
  '路由视图',
  'Pinia',
  '工具'
]

const files = []

function walk(dir, prefix = '') {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) {
      walk(new URL(`${entry.name}/`, dir), relative)
    } else if (/\.(vue|ts|html)$/.test(entry.name)) {
      files.push(relative)
    }
  }
}

walk(root)

const sourceItems = files
  .sort((a, b) => a.localeCompare(b, 'en'))
  .map((file) => {
    const [first] = file.split('/')
    const group = file.includes('/') ? groupNames[first] || first : '入口'
    const extension = file.split('.').pop()
    return {
      group,
      label: file,
      lang: extension === 'ts' ? 'ts' : extension === 'html' ? 'html' : 'vue',
      source: readSource(file)
    }
  })

sourceItems.sort((a, b) => {
  const groupDiff = groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group)
  return groupDiff || a.label.localeCompare(b.label, 'en')
})

export const sources = sourceItems
