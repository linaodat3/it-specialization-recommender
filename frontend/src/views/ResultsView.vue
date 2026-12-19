
<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import {
  getSpecializations,
  getQuizAttempts
} from '../http-client.js'

// ==========================================
// STATE
// ==========================================

const attempts = ref([])
const selectedAttemptId = ref('')

const specializations = ref([])

const loading = ref(true)
const loadingSpecialization = ref(false)

const resultsError = ref('')
const specializationError = ref('')

const showAnswers = ref(false)

// ==========================================
// COMPUTED
// ==========================================

const selectedAttempt = computed(() => {
  return attempts.value.find(
    attempt => attempt._id === selectedAttemptId.value
  ) || attempts.value[0] || null
})

const savedAnswers = computed(() => {
  return selectedAttempt.value?.answers || []
})

const specializationScores = computed(() => {
  return selectedAttempt.value?.specializationScores || []
})

const bestMatch = computed(() => {
  return specializationScores.value[0] || null
})

const hasResults = computed(() => {
  return Boolean(
    selectedAttempt.value &&
    savedAnswers.value.length &&
    specializationScores.value.length
  )
})

const specializationId = computed(() => {
  if (!bestMatch.value?.name) return ''

  const match = specializations.value.find(item =>
    item.name?.toLowerCase() === bestMatch.value.name.toLowerCase()
  )

  return match?._id || ''
})

// ==========================================
// DATE FORMATTING
// ==========================================

function formatDate(dateValue) {
  if (!dateValue) return 'Date unavailable'

  const date = new Date(dateValue)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return new Intl.DateTimeFormat('en', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

function getAttemptNumber(attempt) {
  const index = attempts.value.findIndex(
    item => item._id === attempt._id
  )

  return attempts.value.length - index
}

// ==========================================
// LOAD QUIZ ATTEMPTS
// ==========================================

async function loadQuizAttempts() {
  loading.value = true
  resultsError.value = ''

  try {
    const response = await getQuizAttempts()

    const fetchedAttempts = Array.isArray(response?.attempts)
      ? response.attempts
      : []

    // Sort newest first
    attempts.value = [...fetchedAttempts].sort((a, b) => {
      return (
        new Date(b.completedAt).getTime() -
        new Date(a.completedAt).getTime()
      )
    })

    if (attempts.value.length > 0) {
      // Select latest attempt by default
      selectedAttemptId.value = attempts.value[0]._id

      // Load specialization details
      await loadSpecializations()
    } else {
      selectedAttemptId.value = ''
    }

  } catch (error) {
    console.error('Unable to load quiz attempts:', error)

    resultsError.value =
      error.message || 'Unable to load your quiz results.'

  } finally {
    loading.value = false
  }
}

// ==========================================
// LOAD SPECIALIZATIONS
// ==========================================

async function loadSpecializations() {
  loadingSpecialization.value = true
  specializationError.value = ''

  try {
    const response = await getSpecializations()

    const data = Array.isArray(response)
      ? response
      : response?.specializations || response?.data || []

    specializations.value = data

    if (
      bestMatch.value?.name &&
      !specializations.value.some(item =>
        item.name?.toLowerCase() ===
        bestMatch.value.name.toLowerCase()
      )
    ) {
      specializationError.value =
        'The recommended specialization is not available in the database.'
    }

  } catch (error) {
    console.error('Unable to load specializations:', error)

    specializationError.value =
      error.message || 'Unable to load specialization details.'

  } finally {
    loadingSpecialization.value = false
  }
}

// ==========================================
// ATTEMPT SELECTION
// ==========================================

function selectAttempt(attempt) {
  if (!attempt?._id) return

  selectedAttemptId.value = attempt._id
  showAnswers.value = false
  specializationError.value = ''
}

// ==========================================
// SCORE COLORS
// ==========================================

function getScoreColor(index) {
  const colors = [
    '#FF2D95',
    '#008ED6',
    '#8B7CFF',
    '#55708F',
    '#55708F'
  ]

  return colors[index] || '#55708F'
}

// ==========================================
// ANSWERS
// ==========================================

function toggleAnswers() {
  showAnswers.value = !showAnswers.value
}

// ==========================================
// LIFECYCLE
// ==========================================

onMounted(() => {
  loadQuizAttempts()
})
</script>

<template>
  <main class="results-page">
    <div class="results-container">

      <!-- PAGE HEADER -->

      <header class="results-header">
        <p class="eyebrow">CAREER ASSESSMENT</p>

        <h1>Your Results</h1>

        <p class="header-description">
          Explore your IT specialization matches and track your progress.
        </p>
      </header>

      <!-- LOADING -->

      <section v-if="loading" class="loading-state">
        <span class="loading-spinner"></span>

        <h2>Loading Your Results</h2>

        <p>
          Retrieving your saved quiz attempts...
        </p>
      </section>

      <!-- ERROR -->

      <section
        v-else-if="resultsError"
        class="empty-state"
      >
        <div class="empty-icon error-icon">!</div>

        <h2>Unable to Load Results</h2>

        <p>{{ resultsError }}</p>

        <button
          type="button"
          class="primary-button"
          @click="loadQuizAttempts"
        >
          Try Again
        </button>
      </section>

      <!-- EMPTY STATE -->

      <section
        v-else-if="attempts.length === 0"
        class="empty-state"
      >
        <div class="empty-icon">?</div>

        <h2>No Quiz Results Found</h2>

        <p>
          Complete the quiz to discover your recommended IT specialization.
          Your results will be saved to your account.
        </p>

        <RouterLink
          :to="{ name: 'quiz' }"
          class="primary-button"
        >
          Start Quiz
          <span aria-hidden="true">→</span>
        </RouterLink>
      </section>

      <!-- RESULTS -->

      <template v-else>

        <!-- ATTEMPT HISTORY -->

        <section class="history-section">

          <div class="section-heading">
            <div>
              <p class="eyebrow">YOUR PROGRESS</p>
              <h2>Quiz History</h2>
            </div>

            <span class="section-count">
              {{ attempts.length }}
              {{ attempts.length === 1 ? 'Attempt' : 'Attempts' }}
            </span>
          </div>

          <div class="history-list">

            <button
              v-for="(attempt, index) in attempts"
              :key="attempt._id"
              type="button"
              class="history-item"
              :class="{
                active: selectedAttemptId === attempt._id
              }"
              :aria-pressed="selectedAttemptId === attempt._id"
              @click="selectAttempt(attempt)"
            >
              <span class="history-number">
                {{ attempts.length - index }}
              </span>

              <span class="history-details">
                <strong>
                  {{ index === 0 ? 'Latest Attempt' : `Attempt ${attempts.length - index}` }}
                </strong>

                <small>
                  {{ formatDate(attempt.completedAt) }}
                </small>

                <small class="history-specialization">
                  {{ attempt.recommendedSpecialization }}
                </small>
              </span>

              <span
                v-if="index === 0"
                class="latest-label"
              >
                LATEST
              </span>

              <span
                v-else
                class="history-arrow"
                aria-hidden="true"
              >
                →
              </span>
            </button>

          </div>

          <p class="history-note">
            Select an attempt to view its saved results.
          </p>

        </section>

        <!-- SELECTED ATTEMPT RESULTS -->

        <template v-if="hasResults">

          <!-- ATTEMPT INFORMATION -->

          <div class="attempt-information">
            <span>
              <span class="information-dot"></span>
              Viewing saved attempt
            </span>

            <span>
              {{ formatDate(selectedAttempt.completedAt) }}
            </span>
          </div>

          <!-- BEST MATCH -->

          <section class="best-match-card">

            <div class="best-match-top">

              <span class="best-match-label">
                <span class="status-dot"></span>
                YOUR BEST MATCH
              </span>

              <span class="match-percentage">
                {{ bestMatch.percentage }}%
              </span>

            </div>

            <h2>{{ bestMatch.name }}</h2>

            <p class="match-description">
              Your highest compatibility score based on your quiz answers.
            </p>

            <div
              v-if="loadingSpecialization"
              class="loading-message"
            >
              Loading specialization...
            </div>

            <div
              v-else-if="specializationError"
              class="error-message"
            >
              {{ specializationError }}
            </div>

            <RouterLink
              v-else-if="specializationId"
              :to="{
                name: 'specialization-details',
                params: { slug: specializationId }
              }"
              class="primary-button"
            >
              View Specialization
              <span aria-hidden="true">→</span>
            </RouterLink>

          </section>

          <!-- SPECIALIZATION SCORES -->

          <section class="scores-section">

            <div class="section-heading">
              <h2>Specialization Matches</h2>

              <span class="section-count">
                {{ specializationScores.length }} fields
              </span>
            </div>

            <div class="scores-list">

              <article
                v-for="(item, index) in specializationScores"
                :key="item.name"
                class="score-item"
                :class="{ 'top-score': index === 0 }"
              >

                <div class="score-header">

                  <div class="score-name">
                    <span class="rank-number">
                      {{ index + 1 }}
                    </span>

                    <span>{{ item.name }}</span>
                  </div>

                  <strong class="percentage">
                    {{ item.percentage }}%
                  </strong>

                </div>

                <div
                  class="score-track"
                  role="progressbar"
                  :aria-valuenow="item.percentage"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  :aria-label="`${item.name} compatibility`"
                >
                  <div
                    class="score-fill"
                    :style="{
                      width: `${Math.min(100, Math.max(0, Number(item.percentage) || 0))}%`,
                      backgroundColor: getScoreColor(index)
                    }"
                  ></div>
                </div>

              </article>

            </div>

            <p class="score-note">
              Compatibility scores are based on your answers, not probabilities
              of career success.
            </p>

          </section>

          <!-- ANSWERS -->

          <section class="answers-section">

            <button
              type="button"
              class="answers-toggle"
              :aria-expanded="showAnswers"
              @click="toggleAnswers"
            >

              <span>
                <strong>Review My Answers</strong>

                <small>
                  {{ savedAnswers.length }} questions
                </small>
              </span>

              <span
                class="toggle-icon"
                :class="{ rotated: showAnswers }"
                aria-hidden="true"
              >
                ↓
              </span>

            </button>

            <div
              v-if="showAnswers"
              class="answers-content"
            >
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
            </div>

          </section>

          <!-- BOTTOM ACTIONS -->

          <div class="bottom-actions">

            <RouterLink
              :to="{ name: 'quiz' }"
              class="secondary-button"
            >
              Retake Quiz
              <span aria-hidden="true">↻</span>
            </RouterLink>

          </div>

        </template>

        <!-- INVALID ATTEMPT -->

        <section
          v-else
          class="empty-state"
        >
          <div class="empty-icon error-icon">!</div>

          <h2>Incomplete Saved Results</h2>

          <p>
            This attempt does not contain all the information needed
            to display its results.
          </p>

          <button
            type="button"
            class="primary-button"
            @click="loadQuizAttempts"
          >
            Reload Results
          </button>
        </section>

      </template>

    </div>
  </main>
</template>

<style scoped>
/* ==========================================
   PAGE
========================================== */

.results-page {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 42px 20px 60px;
  background: #090D16;
  color: #EAF2FF;
}

.results-container {
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
}

/* ==========================================
   HEADER
========================================== */

.results-header {
  margin-bottom: 28px;
}

.eyebrow {
  margin: 0 0 7px;
  color: #FF2D95;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 1.7px;
}

.results-header h1 {
  margin: 0;
  color: #F2F6FF;
  font-size: clamp(2rem, 5vw, 2.6rem);
  font-weight: 800;
}

.header-description {
  margin: 10px 0 0;
  color: #A8B9D6;
  line-height: 1.6;
  font-size: 0.9rem;
}

/* ==========================================
   SECTION HEADINGS
========================================== */

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.section-heading h2 {
  margin: 0;
  color: #EAF2FF;
  font-size: 1.15rem;
}

.section-count {
  color: #8FA4C2;
  font-size: 0.78rem;
}

/* ==========================================
   QUIZ HISTORY
========================================== */

.history-section {
  padding: 23px;
  margin-bottom: 22px;
  background: #101827;
  border: 1px solid #20334D;
  border-radius: 14px;
}

.history-list {
  display: grid;
  gap: 10px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 13px;
  width: 100%;
  box-sizing: border-box;
  padding: 14px;
  color: #EAF2FF;
  background: #090D16;
  border: 1px solid #20334D;
  border-radius: 10px;
  text-align: left;
  font: inherit;
  cursor: pointer;
  transition: 0.2s ease;
}

.history-item:hover {
  border-color: #008ED6;
  background: #121D2E;
}

.history-item.active {
  background: rgba(255, 45, 149, 0.07);
  border-color: #FF2D95;
  box-shadow: inset 3px 0 0 #FF2D95;
}

.history-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 37px;
  height: 37px;
  flex-shrink: 0;
  color: #A8B9D6;
  background: #1B2A40;
  border-radius: 9px;
  font-weight: 800;
}

.history-item.active .history-number {
  color: #FF78B9;
  background: rgba(255, 45, 149, 0.15);
}

.history-details {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.history-details strong {
  color: #EAF2FF;
  font-size: 0.9rem;
}

.history-details small {
  color: #8295B5;
  font-size: 0.76rem;
}

.history-details .history-specialization {
  color: #B8C9E2;
  font-weight: 600;
}

.latest-label {
  flex-shrink: 0;
  padding: 5px 8px;
  color: #FF78B9;
  background: rgba(255, 45, 149, 0.12);
  border-radius: 5px;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.7px;
}

.history-arrow {
  color: #8295B5;
  font-size: 1.1rem;
}

.history-note {
  margin: 15px 0 0;
  color: #8295B5;
  font-size: 0.77rem;
}

/* ==========================================
   ATTEMPT INFORMATION
========================================== */

.attempt-information {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
  margin: 0 0 15px;
  color: #8295B5;
  font-size: 0.78rem;
}

.attempt-information > span:first-child {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #FF78B9;
  font-weight: 700;
}

.information-dot,
.status-dot {
  width: 8px;
  height: 8px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #FF2D95;
}

/* ==========================================
   BEST MATCH
========================================== */

.best-match-card {
  padding: 25px;
  margin-bottom: 20px;
  background: linear-gradient(
    125deg,
    rgba(255, 45, 149, 0.10),
    rgba(16, 24, 39, 0.98) 65%
  );
  border: 1px solid rgba(255, 45, 149, 0.35);
  border-radius: 15px;
}

.best-match-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 15px;
}

.best-match-label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #FF78B9;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 1px;
}

.match-percentage {
  color: #FF78B9;
  font-size: 1.65rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.best-match-card h2 {
  margin: 0 0 7px;
  color: #FFFFFF;
  font-size: 1.65rem;
}

.match-description {
  margin: 0 0 20px;
  color: #A8B9D6;
  font-size: 0.9rem;
  line-height: 1.6;
}

/* ==========================================
   BUTTONS
========================================== */

.primary-button,
.secondary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 42px;
  box-sizing: border-box;
  padding: 10px 18px;
  border-radius: 9px;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  transition: 0.2s ease;
}

.primary-button {
  color: #FFFFFF;
  background: #008ED6;
  border: 1px solid #008ED6;
}

.primary-button:hover {
  background: #0077B5;
  transform: translateY(-1px);
}

.secondary-button {
  color: #C2D1E8;
  background: #101827;
  border: 1px solid #29415F;
}

.secondary-button:hover {
  color: #FFFFFF;
  border-color: #008ED6;
  background: #17243A;
}

/* ==========================================
   SCORES
========================================== */

.scores-section {
  padding: 24px;
  margin-bottom: 18px;
  background: #101827;
  border: 1px solid #20334D;
  border-radius: 14px;
}

.scores-list {
  display: grid;
  gap: 20px;
}

.score-item {
  min-width: 0;
}

.score-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 9px;
}

.score-name {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  color: #DCE7F8;
  font-size: 0.92rem;
  font-weight: 600;
}

.rank-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 27px;
  height: 27px;
  flex-shrink: 0;
  border-radius: 7px;
  background: #1B2A40;
  color: #AFC4E2;
  font-size: 0.8rem;
  font-weight: 800;
}

.top-score .rank-number {
  color: #FF78B9;
  background: rgba(255, 45, 149, 0.13);
}

.percentage {
  flex-shrink: 0;
  color: #FFFFFF;
  font-size: 0.95rem;
  font-variant-numeric: tabular-nums;
}

.score-track {
  width: 100%;
  height: 7px;
  overflow: hidden;
  background: #25364D;
  border-radius: 99px;
}

.score-fill {
  height: 100%;
  border-radius: inherit;
  transition: width 0.5s ease;
}

.score-note {
  margin: 20px 0 0;
  color: #8396B2;
  font-size: 0.78rem;
  line-height: 1.6;
}

/* ==========================================
   ANSWERS
========================================== */

.answers-section {
  overflow: hidden;
  margin-bottom: 20px;
  background: #101827;
  border: 1px solid #20334D;
  border-radius: 13px;
}

.answers-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 18px 20px;
  color: #EAF2FF;
  background: transparent;
  border: none;
  text-align: left;
  font: inherit;
  cursor: pointer;
}

.answers-toggle:hover {
  background: rgba(255, 255, 255, 0.025);
}

.answers-toggle > span:first-child {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.answers-toggle strong {
  font-size: 0.95rem;
}

.answers-toggle small {
  color: #8295B5;
  font-size: 0.78rem;
}

.toggle-icon {
  color: #FF78B9;
  font-size: 1.2rem;
  transition: transform 0.2s ease;
}

.toggle-icon.rotated {
  transform: rotate(180deg);
}

.answers-content {
  padding: 0 20px 20px;
  border-top: 1px solid #20334D;
}

.answers-list {
  display: grid;
  gap: 10px;
  padding-left: 22px;
  margin: 16px 0 0;
}

.answers-list li {
  padding: 12px 14px;
  background: #090D16;
  border: 1px solid #20334D;
  border-radius: 9px;
  line-height: 1.5;
}

.answers-list li::marker {
  color: #008ED6;
  font-weight: 700;
}

.question-number {
  display: block;
  margin-bottom: 4px;
  color: #008ED6;
  font-size: 0.77rem;
  font-weight: 700;
}

.answer-text {
  color: #DCE7F8;
  font-size: 0.88rem;
  overflow-wrap: anywhere;
}

/* ==========================================
   LOADING
========================================== */

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 55px 20px;
  background: #101827;
  border: 1px solid #20334D;
  border-radius: 14px;
  text-align: center;
}

.loading-spinner {
  width: 35px;
  height: 35px;
  margin-bottom: 17px;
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

.loading-state h2 {
  margin: 0 0 8px;
  font-size: 1.15rem;
}

.loading-state p {
  margin: 0;
  color: #A8B9D6;
  font-size: 0.88rem;
}

/* ==========================================
   ERROR & EMPTY STATES
========================================== */

.loading-message {
  margin-bottom: 12px;
  color: #A8B9D6;
  font-size: 0.88rem;
}

.error-message {
  margin: 10px 0;
  color: #FF8B9A;
  font-size: 0.88rem;
  line-height: 1.6;
}

.empty-state {
  padding: 35px 22px;
  background: #101827;
  border: 1px solid #20334D;
  border-radius: 14px;
  text-align: center;
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  margin: 0 auto 15px;
  border-radius: 50%;
  color: #FF78B9;
  background: rgba(255, 45, 149, 0.12);
  font-size: 1.5rem;
  font-weight: 800;
}

.error-icon {
  color: #FF8B9A;
  background: rgba(255, 65, 105, 0.12);
}

.empty-state h2 {
  margin: 0 0 9px;
  font-size: 1.2rem;
}

.empty-state p {
  margin: 0 0 20px;
  color: #A8B9D6;
  font-size: 0.9rem;
  line-height: 1.6;
}

/* ==========================================
   BOTTOM ACTIONS
========================================== */

.bottom-actions {
  display: flex;
  justify-content: center;
  padding-top: 5px;
}

/* ==========================================
   RESPONSIVE
========================================== */

@media (max-width: 600px) {
  .results-page {
    padding: 30px 14px 45px;
  }

  .results-header {
    margin-bottom: 22px;
  }

  .history-section,
  .best-match-card,
  .scores-section {
    padding: 19px;
  }

  .best-match-card h2 {
    font-size: 1.4rem;
  }

  .match-percentage {
    font-size: 1.4rem;
  }

  .score-name {
    font-size: 0.84rem;
  }

  .history-item {
    gap: 9px;
    padding: 11px;
  }

  .latest-label {
    font-size: 0.58rem;
  }
}
</style>
