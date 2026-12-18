<script setup>
import { ref, onMounted } from 'vue'
import { getSpecializations } from '../http-client.js'
const savedAnswers = ref([])

try {
  savedAnswers.value = JSON.parse(
    sessionStorage.getItem('quizAnswers') || '[]'
  )
} catch {
  savedAnswers.value = []
}
const recommendedSpecialization = ref(
  sessionStorage.getItem('recommendedSpecialization') || ''
)
const specializationId = ref('')
const loadingSpecialization = ref(false)
const specializationError = ref('')

onMounted(async () => {
  if (!recommendedSpecialization.value) return

  loadingSpecialization.value = true

  try {
    const specializations = await getSpecializations()

    const match = specializations.find(
      item =>
        item.name.toLowerCase() ===
        recommendedSpecialization.value.toLowerCase()
    )

    if (match) {
      specializationId.value = match._id
    } else {
      specializationError.value =
        'The recommended specialization is not available in the database.'
    }
  } catch (error) {
    specializationError.value = error.message
  } finally {
    loadingSpecialization.value = false
  }
})
</script>

<template>
  <main class="results-page">
    <div class="results-container">
      <h1>Your Results</h1>

      <p class="results-subtitle">
        Your IT Specialization Recommender quiz summary
      </p>

      <section
        v-if="savedAnswers.length === 0"
        class="empty-state"
      >
        <h2>No Answers Found</h2>
        <p>Please complete the quiz first to view your answers.</p>

        <RouterLink :to="{ name: 'quiz' }" class="results-button">
          Go to Quiz
        </RouterLink>
      </section>

      <section v-else class="answers-card">
        <h2>Your Quiz Answers</h2>
<div v-if="recommendedSpecialization" class="recommendation-card">
  <h2>Your Recommended Specialization</h2>

  <h3>{{ recommendedSpecialization }}</h3>

  <p>
    Based on your quiz answers, this specialization is your closest match.
  </p>
  <p v-if="loadingSpecialization">
  Loading specialization...
</p>

<p v-else-if="specializationError" class="error">
  {{ specializationError }}
</p>

<RouterLink
  v-else-if="specializationId"
  :to="{
    name: 'specialization-details',
    params: { slug: specializationId }
  }"
  class="results-button"
>
  View Specialization
</RouterLink>
</div>
        <ol class="answers-list">
          <li
            v-for="(answer, index) in savedAnswers"
            :key="index"
          >
            <span class="question-number">
              Question {{ index + 1 }}
            </span>

            <span class="answer-text">
              {{ answer || 'No answer provided' }}
            </span>
          </li>
        </ol>

        <RouterLink :to="{ name: 'quiz' }" class="results-button">
          Retake Quiz
        </RouterLink>
      </section>
    </div>
  </main>
</template>

<style scoped>
.results-page {
  min-height: 100vh;
  padding: 60px 20px;
  background: #090D16;
  color: #EAF2FF;
}

.results-container {
  width: 100%;
  max-width: 850px;
  margin: 0 auto;
}

h1 {
  margin: 0 0 14px;
  color: #EAF2FF;
  text-align: center;
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 800;
  letter-spacing: -1px;
  text-shadow:
    0 0 5px rgba(255, 45, 149, 0.9),
    0 0 12px rgba(255, 45, 149, 0.7),
    0 0 24px rgba(255, 45, 149, 0.45),
    0 0 42px rgba(255, 45, 149, 0.2);
}

.results-subtitle {
  margin: 0 auto 36px;
  color: #A8B9D6;
  text-align: center;
  line-height: 1.7;
}

.answers-card,
.empty-state {
  padding: 30px;
  background: #101827;
  border: 1px solid #203B5C;
  border-radius: 18px;
  box-shadow: 0 0 28px rgba(0, 142, 214, 0.1);
}

h2 {
  margin: 0 0 24px;
  color: #EAF2FF;
  font-size: 1.5rem;
}

.answers-list {
  display: grid;
  gap: 14px;
  padding-left: 24px;
  margin: 0 0 28px;
}

.answers-list li {
  padding: 16px;
  padding-left: 18px;
  background: #090D16;
  border: 1px solid #203B5C;
  border-radius: 12px;
  line-height: 1.6;
}

.answers-list li::marker {
  color: #008ED6;
  font-weight: 700;
}

.question-number {
  display: block;
  margin-bottom: 6px;
  color: #008ED6;
  font-size: 0.9rem;
  font-weight: 700;
}

.answer-text {
  color: #EAF2FF;
  overflow-wrap: anywhere;
}

.empty-state {
  text-align: center;
}

.empty-state p {
  margin-bottom: 24px;
  color: #A8B9D6;
  line-height: 1.7;
}

.results-button {
  display: inline-block;
  padding: 12px 22px;
  color: #FFFFFF;
  background: #008ED6;
  border: 1px solid #008ED6;
  border-radius: 10px;
  font-weight: 700;
  text-decoration: none;
  transition:
    background 0.2s,
    box-shadow 0.2s,
    transform 0.2s;
}

.results-button:hover {
  background: #0077B5;
  box-shadow: 0 0 16px rgba(0, 142, 214, 0.4);
  transform: translateY(-2px);
}

.results-button:focus-visible {
  outline: 2px solid #FF2D95;
  outline-offset: 4px;
}

@media (max-width: 600px) {
  .results-page {
    padding: 40px 16px;
  }

  .answers-card,
  .empty-state {
    padding: 20px;
  }
}
</style>
