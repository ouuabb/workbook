import { inject, provide, ref, watchEffect } from 'vue'

// 用 Symbol 作为 provide/inject 的 key，避免字符串重名。
const THEME_KEY = Symbol('study-board-theme')

export function provideTheme() {
  const theme = ref('day')

  function toggleTheme() {
    theme.value = theme.value === 'day' ? 'night' : 'day'
  }

  // 把主题同步到根元素，方便全局样式和调试。
  watchEffect(() => {
    document.documentElement.dataset.theme = theme.value
  })

  // 后代组件通过 useTheme 取到同一份主题状态。
  provide(THEME_KEY, {
    theme,
    toggleTheme
  })

  return {
    theme,
    toggleTheme
  }
}

export function useTheme() {
  const context = inject(THEME_KEY)

  if (!context) {
    throw new Error('useTheme 必须在 provideTheme 的后代组件中使用')
  }

  return context
}
