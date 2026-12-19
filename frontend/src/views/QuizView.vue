
<script setup>
import { ref, computed, provide } from 'vue'
import { useRouter } from 'vue-router'

import QuestionCard from '../components/QuestionCard.vue'
import QuizHeader from '../components/QuizHeader.vue'

import { useQuizProgress } from '../composables/useQuizProgress'

import {
  getQuestions,
  getQuizTitle,
  getSpecializationScores
} from '../services/quizService'

import { saveQuizAttempt } from '../http-client.js'

const router = useRouter()

// ==========================================
// QUIZ CONFIGURATION
// ==========================================

provide('quizService', {
  getQuestions,
  getQuizTitle
})

const questions = getQuestions()

const { currentQuestion: currentQuestionIndex, progress } =
  useQuizProgress(questions.length)

// ==========================================
// QUIZ STATE
// ==========================================

const selectedAnswer = ref('')
const userAnswers = ref([])

const isSaving = ref(false)
const saveError = ref('')

// ==========================================
// COMPUTED
// ==========================================

const currentQuestion = computed(() => {
  return questions[currentQuestionIndex.value]
})

const isLastQuestion = computed(() => {
  return currentQuestionIndex.value === questions.length - 1
})

const answeredQuestions = computed(() => {
  return userAnswers.value.filter(
    answer => typeof answer === 'string' && answer.trim()
  ).length
})

const canFinish = computed(() => {
  return (
    !isSaving.value &&
    isLastQuestion.value &&
    Boolean(selectedAnswer.value)
  )
})

// ==========================================
// ANSWER HANDLING
// ==========================================

function handleAnswer(answer) {
  if (isSaving.value) return

  selectedAnswer.value = answer

  userAnswers.value[currentQuestionIndex.value] = answer

  saveError.value = ''
}

function goToNextQuestion() {
  if (
    isSaving.value ||
    !selectedAnswer.value ||
    isLastQuestion.value
  ) {
    return
  }

  currentQuestionIndex.value++

  selectedAnswer.value =
    userAnswers.value[currentQuestionIndex.value] || ''

  saveError.value = ''
}

function goToPreviousQuestion() {
  if (
    isSaving.value ||
    currentQuestionIndex.value <= 0
  ) {
    return
  }

  currentQuestionIndex.value--

  selectedAnswer.value =
    userAnswers.value[currentQuestionIndex.value] || ''

  saveError.value = ''
}

// ==========================================
// QUIZ VALIDATION
// ==========================================

function validateAnswers(answers) {
  if (answers.length !== 10 || questions.length !== 10) {
    return 'The quiz must contain exactly 10 questions.'
  }

  const hasEmptyAnswer = answers.some(answer => {
    return (
      typeof answer !== 'string' ||
      !answer.trim()
    )
  })

  if (hasEmptyAnswer) {
    return 'Please answer all questions before finishing the quiz.'
  }

  return ''
}

// ==========================================
// FINISH QUIZ & SAVE ATTEMPT
// ==========================================

async function finishQuiz() {
  if (isSaving.value || !selectedAnswer.value) {
    return
  }

  // Store the final answer
  userAnswers.value[currentQuestionIndex.value] =
    selectedAnswer.value

  const answers = [...userAnswers.value]

  // Validate answers
  const validationError = validateAnswers(answers)

  if (validationError) {
    saveError.value = validationError
    return
  }

  // Calculate specialization scores
  let scores

  try {
    scores = getSpecializationScores(answers)
  } catch (error) {
    console.error('Score calculation error:', error)

    saveError.value =
      'Unable to calculate your results. Please try again.'

    return
  }

  if (!Array.isArray(scores) || scores.length === 0) {
    saveError.value =
      'No specialization results were generated.'

    return
  }

  const recommendedSpecialization = scores[0].name

  if (!recommendedSpecialization) {
    saveError.value =
      'Unable to determine your recommended specialization.'

    return
  }

  // Start saving
  isSaving.value = true
  saveError.value = ''

  try {
    // Save attempt in the authenticated user's account
    const response = await saveQuizAttempt({
      answers,
      specializationScores: scores,
      recommendedSpecialization
    })

    // Ensure the backend confirms successful creation
    if (!response || !response.attempt) {
      throw new Error(
        'The server did not confirm saving your quiz attempt.'
      )
    }

    // Update temporary session data after successful save
    sessionStorage.setItem('quizCompleted', 'true')

    sessionStorage.setItem(
      'quizAnswers',
      JSON.stringify(answers)
    )

    sessionStorage.setItem(
      'specializationScores',
      JSON.stringify(scores)
    )

    sessionStorage.setItem(
      'recommendedSpecialization',
      recommendedSpecialization
    )

    // Navigate to results
    await router.push({
      name: 'results'
    })

  } catch (error) {
    console.error('Quiz submission error:', error)

    saveError.value =
      error.message ||
      'Failed to save your quiz. Please check your connection and try again.'

  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <main class="quiz-page">
    <div class="quiz-container">

      <!-- Header -->
      <header class="quiz-heading">
        
    

      
       
      
      </header>

      <!-- Quiz Header -->
      <QuizHeader />

      <!-- Progress -->
      <section class="progress-section">

        <div class="progress-labels">
          <div>
            <span class="progress-caption">
              QUIZ PROGRESS
            </span>

            <p>
              {{ answeredQuestions }} of {{ questions.length }}
              questions answered
            </p>
          </div>

          <strong>
            {{ progress }}%
          </strong>
        </div>

        <div
          class="progress-track"
          role="progressbar"
          :aria-valuenow="progress"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Quiz progress"
        >
          <div
            class="progress-fill"
            :style="{ width: `${progress}%` }"
          ></div>
        </div>

        <div class="question-counter">
          <span>
            Question {{ currentQuestionIndex + 1 }}
            of {{ questions.length }}
          </span>

          <span v-if="isLastQuestion" class="last-question">
            Final Question
          </span>
        </div>

      </section>

      <!-- Question -->
      <section class="question-section">

        <QuestionCard
          v-if="currentQuestion"
          :question="currentQuestion.question"
          :answers="currentQuestion.answers"
          :selected-answer="selectedAnswer"
          @answer-selected="handleAnswer"
        />

      </section>

      <!-- Error Message -->
      <div
        v-if="saveError"
        class="error-message"
        role="alert"
      >
        <span class="error-icon">!</span>

        <p>{{ saveError }}</p>
      </div>

      <!-- Saving Message -->
      <div
        v-if="isSaving"
        class="saving-message"
        role="status"
        aria-live="polite"
      >
        <span class="loading-spinner"></span>

        <div>
          <strong>Saving your results...</strong>

          <p>
            Please wait while we securely save your quiz attempt.
          </p>
        </div>
      </div>

      <!-- Navigation -->
      <div class="quiz-actions">

        <button
          type="button"
          class="secondary-button"
          :disabled="
            currentQuestionIndex === 0 || isSaving
          "
          @click="goToPreviousQuestion"
        >
          <span aria-hidden="true">←</span>
          Previous
        </button>

        <button
          v-if="!isLastQuestion"
          type="button"
          class="next-button"
          :disabled="!selectedAnswer || isSaving"
          @click="goToNextQuestion"
        >
          Next Question
          <span aria-hidden="true">→</span>
        </button>

        <button
          v-else
          type="button"
          class="finish-button"
          :disabled="!canFinish"
          @click="finishQuiz"
        >
          <template v-if="isSaving">
            Saving...
          </template>

          <template v-else>
            Finish Quiz
            <span aria-hidden="true">✓</span>
          </template>
        </button>

      </div>

      <!-- Footer -->
      <footer class="quiz-footer">
        <span>
          Your answers help us understand your IT interests
        </span>
      </footer>

    </div>
  </main>
</template>

<style scoped>
/* ==========================================
   PAGE
========================================== */

.quiz-page {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 48px 20px;
  color: #EAF2FF;
  background:
    radial-gradient(
      ellipse at 50% 0%,
      rgba(0, 142, 214, 0.09),
      transparent 45%
    ),
    #090D16;
}

.quiz-container {
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
}

/* ==========================================
   HEADER
========================================== */

.quiz-heading {
  margin-bottom: 34px;
  text-align: center;
}

.quiz-label {
  display: inline-block;
  margin-bottom: 14px;
  padding: 7px 14px;
  color: #FF2D95;
  background: rgba(255, 45, 149, 0.09);
  border: 1px solid rgba(255, 45, 149, 0.25);
  border-radius: 30px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 2px;
}

.quiz-page h1 {
  margin: 0 auto 14px;
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 800;
  line-height: 1.2;
  color: #EAF2FF;
  text-shadow:
    0 0 8px rgba(255, 45, 149, 0.5),
    0 0 20px rgba(255, 45, 149, 0.2);
}

.quiz-subtitle {
  max-width: 650px;
  margin: 0 auto;
  color: #A8B9D6;
  font-size: 1rem;
  line-height: 1.8;
}

/* ==========================================
   PROGRESS
========================================== */

.progress-section {
  width: 100%;
  max-width: 760px;
  margin: 30px auto;
  padding: 22px;
  box-sizing: border-box;
  background: #101827;
  border: 1px solid #203B5C;
  border-radius: 15px;
}

.progress-labels {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 15px;
}

.progress-caption {
  color: #8295B5;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 1.4px;
}

.progress-labels p {
  margin: 6px 0 0;
  color: #A8B9D6;
  font-size: 0.9rem;
}

.progress-labels strong {
  color: #FF2D95;
  font-size: 1.5rem;
}

.progress-track {
  height: 9px;
  overflow: hidden;
  background: #203B5C;
  border-radius: 999px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(
    90deg,
    #008ED6,
    #FF2D95
  );
  border-radius: inherit;
  box-shadow: 0 0 12px rgba(255, 45, 149, 0.4);
  transition: width 0.35s ease;
}

.question-counter {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 13px;
  color: #8295B5;
  font-size: 0.85rem;
}

.last-question {
  color: #FF2D95;
  font-weight: 700;
}

/* ==========================================
   QUESTION
========================================== */

.question-section {
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
}

.quiz-page :deep(.question-card) {
  width: 100%;
  max-width: 760px;
  box-sizing: border-box;
  margin: 0 auto;
}

/* ==========================================
   ERROR
========================================== */

.error-message {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  max-width: 760px;
  box-sizing: border-box;
  margin: 20px auto;
  padding: 14px 18px;
  color: #FFB5C5;
  background: rgba(255, 65, 105, 0.09);
  border: 1px solid rgba(255, 65, 105, 0.35);
  border-radius: 10px;
}

.error-message p {
  margin: 0;
  line-height: 1.5;
}

.error-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 23px;
  height: 23px;
  color: #FFFFFF;
  background: #E84B70;
  border-radius: 50%;
  font-weight: 800;
}

/* ==========================================
   SAVING STATE
========================================== */

.saving-message {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  max-width: 760px;
  box-sizing: border-box;
  margin: 20px auto;
  padding: 17px 20px;
  background: rgba(0, 142, 214, 0.09);
  border: 1px solid rgba(0, 142, 214, 0.35);
  border-radius: 10px;
}

.saving-message strong {
  color: #EAF2FF;
}

.saving-message p {
  margin: 5px 0 0;
  color: #A8B9D6;
  font-size: 0.88rem;
  line-height: 1.5;
}

.loading-spinner {
  width: 23px;
  height: 23px;
  flex-shrink: 0;
  border: 3px solid rgba(0, 142, 214, 0.2);
  border-top-color: #008ED6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ==========================================
   ACTIONS
========================================== */

.quiz-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 14px;
  width: 100%;
  max-width: 760px;
  margin: 28px auto;
}

.quiz-actions button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 46px;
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

/* ==========================================
   FOOTER
========================================== */

.quiz-footer {
  margin-top: 35px;
  text-align: center;
  color: #667A99;
  font-size: 0.82rem;
}

/* ==========================================
   RESPONSIVE
========================================== */

@media (max-width: 600px) {
  .quiz-page {
    padding: 28px 12px;
  }

  .quiz-heading {
    margin-bottom: 25px;
  }

  .quiz-subtitle {
    font-size: 0.9rem;
  }

  .progress-section {
    padding: 16px;
  }

  .quiz-actions {
    justify-content: stretch;
  }

  .quiz-actions button {
    flex: 1;
    padding: 12px 14px;
  }

  .saving-message {
    align-items: flex-start;
  }
}
</style>
