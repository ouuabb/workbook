<script setup>
import { bus } from '../bus.js'

let nextId = 1

function send() {
  // TODO：bus.emit('item:saved', { id: nextId++ })
}
</script>

<template>
  <div class="box">
    <p class="small">SenderPanel（发送方）</p>
    <button type="button" @click="send">发送 item:saved</button>
  </div>
</template>
