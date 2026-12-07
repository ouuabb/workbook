<script setup>
/**
 * 欢迎页。
 *
 * 这里只做一件事：把名字写入 session store。
 * 路由守卫会在下一次导航时放行。
 */
import { nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSessionStore } from '../stores/session.js'

const router = useRouter()
const route = useRoute()
const session = useSessionStore()

const name = ref('')
const error = ref('')
const inputRef = ref(null)

onMounted(async () => {
  // 等 DOM 挂载完成后再聚焦。
  await nextTick()
  inputRef.value?.focus()
})

function submit() {
  error.value = ''

  if (!session.setName(name.value)) {
    error.value = '请输入一个名字。'
    return
  }

  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
  // 只接受站内路径，避免把用户带到外部地址。
  const target = redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/'
  router.replace(target)
}
</script>

<template>
  <section class="page page--narrow">
    <h1>先留一个名字</h1>
    <p class="muted">这些数据只保存在本机浏览器里，没有后端，也没有登录系统。</p>

    <form class="form" @submit.prevent="submit">
      <label class="field">
        <span class="field__label">你的名字</span>
        <input
          ref="inputRef"
          v-model="name"
          class="field__input"
          placeholder="例如：小林"
          autocomplete="name"
        />
      </label>

      <p v-if="error" class="error">{{ error }}</p>

      <button class="btn btn--primary" type="submit">开始阅读</button>
    </form>

    <p class="hint">这个名字只用于路由守卫演示，不会上传。</p>
  </section>
</template>
