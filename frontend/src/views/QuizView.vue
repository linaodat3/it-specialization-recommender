<script setup>
import { ref, computed, provide } from 'vue'
import { useRouter } from 'vue-router'
import QuestionCard from '../components/QuestionCard.vue'
import {
  getQuestions,
  getQuizTitle,
  getRecommendedSpecialization
} from '../services/quizService'
import QuizHeader from '../components/QuizHeader.vue'
import { useQuizProgress } from '../composables/useQuizProgress'
import { onBeforeRouteLeave } from 'vue-router' 
const router = useRouter()

provide('quizService', {
  getQuestions,
  getQuizTitle
})

const questions = getQuestions()

const { currentQuestion: currentQuestionIndex, progress } =
  useQuizProgress(questions.length)

const selectedAnswer = ref('')
const userAnswers = ref([])

const currentQuestion = computed(() => {
  return questions[currentQuestionIndex.value]
})

function handleAnswer(answer) {
  selectedAnswer.value = answer
  userAnswers.value[currentQuestionIndex.value] = answer
}

function goToNextQuestion() {
  if (
    selectedAnswer.value &&
    currentQuestionIndex.value < questions.length - 1
  ) {
    currentQuestionIndex.value++
    selectedAnswer.value =
      userAnswers.value[currentQuestionIndex.value] || ''
  }
}

function goToPreviousQuestion() {
  if (currentQuestionIndex.value > 0) {
    currentQuestionIndex.value--
    selectedAnswer.value =
      userAnswers.value[currentQuestionIndex.value] || ''
  }
}

function finishQuiz() {
  if (!selectedAnswer.value) return

  userAnswers.value[currentQuestionIndex.value] = selectedAnswer.value

  const recommendedSpecialization =
    getRecommendedSpecialization(userAnswers.value)

  sessionStorage.setItem('quizCompleted', 'true')
  sessionStorage.setItem(
    'quizAnswers',
    JSON.stringify(userAnswers.value)
  )
  sessionStorage.setItem(
    'recommendedSpecialization',
    recommendedSpecialization
  )

  router.push({ name: 'results' })
}

</script>


<template>
  <main class="quiz-page">
    <h1>Quiz Page</h1>

    <QuizHeader />

    <div class="progress-section">
      <p>Progress: {{ progress }}%</p>
      <div class="progress-track">
        <div
          class="progress-fill"
          :style="{ width: `${progress}%` }"
        ></div>
      </div>
    </div>

    <QuestionCard
      :question="currentQuestion.question"
      :answers="currentQuestion.answers"
      :selected-answer="selectedAnswer"
      @answer-selected="handleAnswer"
    />

    <div class="quiz-actions">
      <button
        class="secondary-button"
        :disabled="currentQuestionIndex === 0"
        @click="goToPreviousQuestion"
      >
        Previous
      </button>

      <button
        v-if="currentQuestionIndex < questions.length - 1"
        :disabled="!selectedAnswer"
        @click="goToNextQuestion"
      >
        Next
      </button>

      <button
        v-else
        class="finish-button"
        :disabled="!selectedAnswer"
        @click="finishQuiz"
      >
        Finish Quiz
      </button>
    </div>
  </main>
</template>

<style scoped>
.quiz-page {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 40px 20px;
  color: #EAF2FF;
  background: #090D16;
}

.quiz-page > h1 {
  margin: 0 auto 28px;
  text-align: center;
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 800;
  color: #EAF2FF;
  text-shadow:
    0 0 8px rgba(255, 45, 149, 0.7),
    0 0 20px rgba(255, 45, 149, 0.35);
}

.progress-section {
  width: 100%;
  max-width: 760px;
  margin: 24px auto;
}

.progress-section p {
  color: #A8B9D6;
  font-weight: 600;
}

.progress-track {
  height: 9px;
  overflow: hidden;
  background: #203B5C;
  border-radius: 999px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #008ED6, #FF2D95);
  border-radius: inherit;
  box-shadow: 0 0 12px rgba(255, 45, 149, 0.4);
  transition: width 0.3s ease;
}

.quiz-page :deep(.question-card) {
  width: 100%;
  max-width: 760px;
  box-sizing: border-box;
  margin: 0 auto;
}

.quiz-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 14px;
  width: 100%;
  max-width: 760px;
  margin: 24px auto;
}

.quiz-actions button {
  padding: 12px 24px;
  color: #FFFFFF;
  background: #008ED6;
  border: 1px solid transparent;
  border-radius: 9px;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s ease;
}

.quiz-actions button:hover:not(:disabled) {
  background: #0075B5;
  box-shadow: 0 0 14px rgba(0, 142, 214, 0.3);
  transform: translateY(-2px);
}

.quiz-actions .secondary-button {
  color: #A8B9D6;
  background: #101827;
  border-color: #203B5C;
}

.quiz-actions .secondary-button:hover:not(:disabled) {
  color: #FFFFFF;
  background: #17243A;
  border-color: #008ED6;
}

.quiz-actions .finish-button {
  background: #FF2D95;
  box-shadow: 0 0 12px rgba(255, 45, 149, 0.18);
}

.quiz-actions .finish-button:hover:not(:disabled) {
  background: #E91E83;
  box-shadow: 0 0 20px rgba(255, 45, 149, 0.35);
}

.quiz-actions button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

.quiz-actions button:focus-visible {
  outline: 2px solid #FF2D95;
  outline-offset: 4px;
}

@media (max-width: 600px) {
  .quiz-page {
    padding: 26px 12px;
  }

  .quiz-actions {
    justify-content: stretch;
  }

  .quiz-actions button {
    flex: 1;
    padding: 12px 14px;
  }
}
</style>
