/**
 * scripts/vue-flags-plugin.mjs —— 用纯 JS 替换 Vue 的编译期特性开关
 *
 * 为什么需要它：
 *   Vue / Vue Router / Pinia 发布的 ESM 构建（esm-bundler）里会引用
 *   `__VUE_OPTIONS_API__`、`__VUE_PROD_DEVTOOLS__`、`process.env.NODE_ENV`
 *   这类「由打包器替换」的常量。Vite 默认用 esbuild 的 define 做替换，但本机
 *   沙箱禁止 esbuild 起子进程（spawn EPERM），所以我们用这个只有几十行的小
 *   插件做同样的字符串替换：构建期把 define 相关逻辑跳过。
 *
 * 注意：插件的 transform 在 Vite 里对「所有被处理的模块」生效，包括
 * node_modules 下的依赖，因此一次替换即可覆盖 vue、vue-router、pinia、mitt。
 */

const NODE_ENV_RE = /process\.env\.NODE_ENV/g
const FLAGS_RE = /__VUE_OPTIONS_API__|__VUE_PROD_DEVTOOLS__|__VUE_PROD_HYDRATION_MISMATCH_DETAILS__/g
const IMPORT_META_ENV_RE = /import\.meta\.env\.(DEV|PROD|MODE|BASE_URL|SSR)\b/g
const IMPORT_META_HOT_RE = /import\.meta\.hot\b/g
const SCRIPT_RE = /\.[mc]?[jt]sx?$|\.vue$/

export default function vueFlagsPlugin({ mode = 'production', isBuild = true } = {}) {
  const isProduction = mode === 'production'
  const nodeEnv = JSON.stringify(isProduction ? 'production' : 'development')

  const importMetaEnv = {
    DEV: isProduction ? 'false' : 'true',
    PROD: isProduction ? 'true' : 'false',
    MODE: nodeEnv,
    BASE_URL: '"/"',
    SSR: 'false',
  }

  return {
    name: 'teaching:vue-flags',
    // pre：在插件链最前面替换，后续插件拿到的就是普通常量
    enforce: 'pre',
    transform(code, id) {
      if (!SCRIPT_RE.test(id.split('?')[0])) return null
      const hasHot = isBuild && code.includes('import.meta.hot')
      if (
        !hasHot &&
        !code.includes('process.env.NODE_ENV') &&
        !code.includes('__VUE_') &&
        !code.includes('import.meta.env.')
      ) {
        return null
      }

      let next = code
        .replace(NODE_ENV_RE, nodeEnv)
        .replace(FLAGS_RE, (flag) => (flag === '__VUE_OPTIONS_API__' ? 'true' : 'false'))
        .replace(IMPORT_META_ENV_RE, (_match, key) => importMetaEnv[key])

      // 构建产物里没有 HMR：Vite 原本也把它 define 成 undefined。这里只做构建，
      // 开发服务器保留 import.meta.hot，交给 Vite 注入热更新客户端。
      if (hasHot) next = next.replace(IMPORT_META_HOT_RE, 'undefined')

      return next
    },
  }
}
