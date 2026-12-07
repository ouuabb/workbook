<template>
  <span class="clock" aria-label="当前时间">{{ time }}</span>
</template>

<script setup>
import { useClock } from '../composables/useClock'

const { time } = useClock()
</script>
