import { inject, provide, ref, watchEffect } from 'vue'

const THEME_KEY = Symbol('study-board-theme')

/**
 * 阶段 1 / 工作流：主题从根组件流向所有后代
 *
 * 这个文件是练习起点，不是答案。
 *
 * 你要完成：
 * 1. 让 toggleTheme 在 day 和 night 之间切换。
 * 2. 用 watchEffect 把 theme 写到
 *    document.documentElement.dataset.theme，保证 CSS 变量跟着变。
 * 3. 用 provide(THEME_KEY, { theme, toggleTheme }) 提供同一份状态。
 *
 * 验收：点击页头的主题按钮，页面配色变化；刷新后不要求保留主题。
 */
export function provideTheme() {
  const theme = ref('day')

  function toggleTheme() {
    // TODO：切换 day / night。
  }

  // TODO：用 watchEffect 同步 document.documentElement.dataset.theme。

  // TODO：用 provide 把 theme 和 toggleTheme 提供给后代。

  return {
    theme,
    toggleTheme
  }
}

/**
 * 阶段 1 / 工作流：后代组件读取主题
 *
 * 你要完成：
 * 1. 用 inject(THEME_KEY) 读取根组件提供的内容。
 * 2. 找不到时抛出明确错误，而不是静默返回一份假数据。
 *
 * 当前保留一个安全兜底，让你在还没完成 provide 时也能启动项目。
 */
export function useTheme() {
  const context = inject(THEME_KEY)

  if (context) {
    return context
  }

  // TODO：完成 provide 后，删除这个兜底，改为抛出错误。
  return {
    theme: ref('day'),
    toggleTheme() {}
  }
}
