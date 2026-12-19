<script setup>
import { inject } from 'vue'

const quizService = inject('quizService')
const quizTitle = quizService.getQuizTitle()
</script>

<template>
</template>
