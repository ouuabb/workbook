<script setup>
import { reactive, ref } from 'vue'
import ProfileCard from './ProfileCard.vue'

const user = reactive({ name: '小林' })
const tags = ref(['Vue'])
const logs = ref([])
const readyInfo = ref('暂无')
const showDefaultCard = ref(false)

function renameParent() {
  user.name = user.name === '小林' ? '小王' : '小林'
  logs.value.push('父组件改名：' + user.name)
}

function toShortName() {
  user.name = '王'
  logs.value.push('父组件传入单字名：王（触发 validator 警告）')
}

function onRename() {
  user.name = '父组件已改名'
  logs.value.push('收到子组件 rename 事件')
}

function onAddTag() {
  tags.value.push('事件标签')
  logs.value.push('收到子组件 add-tag 事件，父组件追加事件标签')
}

function onProfileReady(info) {
  readyInfo.value = info.name + '（' + info.tags.join(' / ') + '）'
  logs.value.push('函数 prop 收到子组件数据：' + readyInfo.value)
}

function toggleDefaultCard() {
  showDefaultCard.value = !showDefaultCard.value
  logs.value.push(showDefaultCard.value ? '显示不传 tags 的实例' : '隐藏不传 tags 的实例')
}

function addLog(message) {
  logs.value.push(message)
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-7.1 · props</p>
      <h1>props 单向数据流</h1>
      <p class="hint">
        父组件传值，props 只读；子组件想改值就 emit 事件让父组件修改。
      </p>
      <ProfileCard
        :name="user.name"
        :tags="tags"
        :nickname="null"
        multi-word-prop="来自父级的 kebab-case"
        :on-profile-ready="onProfileReady"
        @rename="onRename"
        @add-tag="onAddTag"
        @log="addLog"
      />
      <p class="value">函数 prop 收到子组件数据：<strong>{{ readyInfo }}</strong></p>
      <h2>父组件状态</h2>
      <p class="value">父组件 name：<strong>{{ user.name }}</strong></p>
      <p class="value">父组件 tags：<strong>{{ tags.join(' / ') }}</strong></p>
      <div class="row">
        <button type="button" @click="renameParent">父组件改名</button>
        <button type="button" @click="toShortName">改成单字名（触发 validator 警告）</button>
        <button type="button" @click="toggleDefaultCard">
          {{ showDefaultCard ? '隐藏不传 tags 的实例' : '显示不传 tags 的实例' }}
        </button>
      </div>
      <h2 v-if="showDefaultCard">第二个实例（不传 tags，观察默认值）</h2>
      <ProfileCard
        v-if="showDefaultCard"
        name="默认标签实例"
        :on-profile-ready="onProfileReady"
        @rename="onRename"
        @add-tag="onAddTag"
        @log="addLog"
      />
      <ul class="logs">
        <li v-for="(item, index) in logs" :key="index">{{ item }}</li>
      </ul>
    </section>
  </main>
</template>
