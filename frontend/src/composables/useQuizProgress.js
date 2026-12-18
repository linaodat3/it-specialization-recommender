import { ref, computed } from 'vue'

export function useQuizProgress(totalQuestions) {
  const currentQuestion = ref(0)
 const progress = computed(() => {
  return ((currentQuestion.value + 1) / totalQuestions) * 100
})

  return {
    currentQuestion,
    progress
  }
}
