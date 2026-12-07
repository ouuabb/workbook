<script setup>
/**
 * 读者资料子页面。
 *
 * inject 读取根组件提供的应用名，演示跨层通信。
 */
import { inject, ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseInput from '../../components/BaseInput.vue'
import { useToast } from '../../composables/useToast.js'
import { useSessionStore } from '../../stores/session.js'

const appName = inject('appName', '应用')
const session = useSessionStore()
const router = useRouter()
const { notify } = useToast()

const name = ref(session.name)

function save() {
  if (!session.setName(name.value)) {
    notify('名字不能为空')
    return
  }
  notify('资料已更新')
}

function logout() {
  session.clear()
  router.replace({ name: 'welcome' })
}
</script>

<template>
  <div class="panel">
    <h2>{{ appName }} · 读者资料</h2>
    <p class="muted">当前名字：{{ session.displayName }}</p>

    <form class="form" @submit.prevent="save">
      <BaseInput v-model="name" label="名字" hint="只保存在本机" />
      <div class="form__actions">
        <button class="btn btn--primary" type="submit">保存</button>
        <button class="btn" type="button" @click="logout">清空并退出</button>
      </div>
    </form>
  </div>
</template>
