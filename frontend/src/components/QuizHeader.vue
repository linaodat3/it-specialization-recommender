<script setup>
import { inject } from 'vue'

const quizService = inject('quizService')
const quizTitle = quizService.getQuizTitle()
</script>

<template>
  <header>
    <h1>{{ quizTitle }}</h1>
  </header>
</template>
