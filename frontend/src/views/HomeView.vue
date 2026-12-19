
<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getQuestions } from '../services/quizService'
import {
  getQuizAttempts,
  isAuthenticated
} from '../http-client'

const router = useRouter()

const userName = ref('')
const accountName = ref('')
const nameInput = ref(null)

const canViewResults = ref(false)
const loading = ref(false)
const errorMessage = ref('')

const totalQuestions = getQuestions().length
const totalSpecializations = 5

// Get the logged-in user's name
function getAccountName() {
  try {
    const savedUser = localStorage.getItem('user')

    if (!savedUser) return ''

    const user = JSON.parse(savedUser)

    if (!user || typeof user !== 'object') return ''

    const fullName =
      user.name ||
      user.fullName ||
      user.username ||
      [user.firstName, user.lastName].filter(Boolean).join(' ')

    return typeof fullName === 'string'
      ? fullName.trim()
      : ''
  } catch (error) {
    console.error('Unable to read user information:', error)
    return ''
  }
}

onMounted(async () => {
  // Require authentication
  if (!isAuthenticated()) {
    router.replace({ name: 'login' })
    return
  }

  // Load account name
  const name = getAccountName()

  if (name) {
    accountName.value = name
    userName.value = name
  }

  // Check previous quiz attempts
  try {
    const response = await getQuizAttempts()

    canViewResults.value =
      Array.isArray(response?.attempts) &&
      response.attempts.length > 0
  } catch (error) {
    console.error('Failed to load quiz attempts:', error)
    canViewResults.value = false
  }
})

function focusName() {
  document.getElementById('start')?.scrollIntoView({
    behavior: 'smooth',
    block: 'center'
  })

  setTimeout(() => {
    if (!accountName.value) {
      nameInput.value?.focus()
    }
  }, 400)
}

function exploreSpecializations() {
  router.push({ name: 'specializations' })
}

// Start quiz only after the user clicks Start Quiz
async function startQuiz() {
  errorMessage.value = ''

  // Check authentication
  if (!isAuthenticated()) {
    router.replace({ name: 'login' })
    return
  }

  const name = userName.value.trim()

  // Validate name
  if (!name || name.length < 2) {
    errorMessage.value = 'Please enter at least 2 characters.'
    nameInput.value?.focus()
    return
  }

  loading.value = true

  try {
    localStorage.setItem('userName', name)

    // Grant one-time permission to enter the quiz
    sessionStorage.setItem('quizStarted', 'true')

    const navigationFailure = await router.push({
      name: 'quiz'
    })

    if (navigationFailure) {
      sessionStorage.removeItem('quizStarted')
      errorMessage.value = 'Unable to open the quiz. Please try again.'
    }
  } catch (error) {
    sessionStorage.removeItem('quizStarted')

    console.error('Unable to open quiz:', error)
    errorMessage.value = 'Unable to open the quiz. Please try again.'
  } finally {
    loading.value = false
  }
}

function openResults() {
  if (!isAuthenticated()) {
    router.replace({ name: 'login' })
    return
  }

  router.push({ name: 'results' })
}
</script>

<template>
  <main class="home-page">

    <!-- Hero -->
    <section class="hero">
      <div class="eyebrow">YOUR NEXT STEP</div>

      <h1>
        Find your place<br />
        in <span>technology</span>
      </h1>

      <p>
        Explore different IT fields and discover
        what suits you best.
      </p>

      <div class="hero-actions">
        <button class="primary-button" @click="focusName">
          Get started <span>→</span>
        </button>

        <button
          class="text-button"
          @click="exploreSpecializations"
        >
          Explore fields
        </button>
      </div>
    </section>

    <!-- Overview -->
    <section class="stats">
      <div class="stat">
        <strong>{{ totalQuestions }}</strong>
        <span>Questions</span>
      </div>

      <div class="stat">
        <strong>{{ String(totalSpecializations).padStart(2, '0') }}</strong>
        <span>IT fields</span>
      </div>

      <div class="stat">
        <strong>01</strong>
        <span>Personal path</span>
      </div>
    </section>

    <!-- Start -->
    <section id="start" class="start-section">
      <div class="section-heading">
        <span class="eyebrow">GET STARTED</span>
        <h2>Let's begin.</h2>
      </div>

      <form @submit.prevent="startQuiz">
        <label for="userName">Name</label>

        <input
          id="userName"
          ref="nameInput"
          v-model="userName"
          type="text"
          :placeholder="accountName ? '' : 'Your name'"
          autocomplete="given-name"
          maxlength="50"
          :readonly="Boolean(accountName)"
          required
        />

        <p v-if="accountName" class="account-note">
          Your name is taken from your account.
        </p>

        <p
          v-if="errorMessage"
          class="error-message"
          role="alert"
        >
          {{ errorMessage }}
        </p>

        <button
          class="primary-button submit-button"
          type="submit"
          :disabled="loading"
        >
          {{ loading ? 'Loading...' : 'Start quiz' }}
          <span>→</span>
        </button>
      </form>

      <button
        v-if="canViewResults"
        class="previous-results"
        @click="openResults"
      >
        View previous results →
      </button>
    </section>

  </main>
</template>

<style scoped>
.home-page {
  --background: #080d19;
  --surface: #101827;
  --border: #263248;
  --text: #f1f5f9;
  --muted: #9aa8bd;
  --accent: #c99be2;

  min-height: 100vh;
  padding: 0 8%;
  background: var(--background);
  color: var(--text);
}

/* Hero */
.hero {
  max-width: 1000px;
  margin: auto;
  padding: 120px 0 90px;
}

.eyebrow {
  color: var(--muted);
  font-size: 10px;
  letter-spacing: 2px;
  font-weight: 600;
}

.hero h1 {
  margin: 24px 0 18px;
  font-size: clamp(44px, 6vw, 70px);
  line-height: 1.12;
  letter-spacing: -2.5px;
  font-weight: 700;
}

.hero h1 span {
  color: var(--accent);
}

.hero p {
  max-width: 400px;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.8;
}

.hero-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 24px;
  margin-top: 30px;
}

/* Buttons */
.primary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  padding: 13px 19px;
  border: none;
  border-radius: 6px;
  background: #9956b5;
  color: white;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.primary-button:hover {
  background: #ae6bc7;
}

.primary-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.text-button,
.previous-results {
  padding: 10px 0;
  border: none;
  background: transparent;
  color: var(--muted);
  font-size: 13px;
  cursor: pointer;
  transition: color 0.2s;
}

.text-button:hover,
.previous-results:hover {
  color: var(--accent);
}

/* Stats */
.stats {
  max-width: 1000px;
  margin: auto;
  padding: 24px 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.stat {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-left: 25px;
  border-right: 1px solid var(--border);
}

.stat:first-child {
  padding-left: 0;
}

.stat:last-child {
  border-right: none;
}

.stat strong {
  color: var(--accent);
  font-size: 26px;
  font-weight: 600;
}

.stat span {
  color: var(--muted);
  font-size: 12px;
}

/* Start section */
.start-section {
  max-width: 1000px;
  margin: 85px auto;
  padding: 38px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
}

.section-heading h2 {
  margin: 12px 0 0;
  font-size: 27px;
  font-weight: 600;
}

.start-section form {
  max-width: 390px;
  margin-top: 25px;
}

.start-section label {
  display: block;
  margin-bottom: 9px;
  color: var(--text);
  font-size: 12px;
}

.start-section input {
  width: 100%;
  height: 45px;
  padding: 0 13px;
  border: 1px solid var(--border);
  border-radius: 6px;
  outline: none;
  background: var(--background);
  color: white;
  font-size: 13px;
  transition: border-color 0.2s;
}

.start-section input:focus {
  border-color: var(--accent);
}

.start-section input:read-only {
  opacity: 0.85;
  cursor: default;
}

.start-section input::placeholder {
  color: #718096;
}

.account-note {
  margin-top: 8px;
  color: var(--muted);
  font-size: 11px;
}

.submit-button {
  width: 100%;
  margin-top: 13px;
}

.error-message {
  margin-top: 9px;
  color: #fda4af;
  font-size: 12px;
}

.previous-results {
  display: block;
  margin-top: 16px;
  color: var(--accent);
}

/* Responsive */
@media (max-width: 600px) {
  .home-page {
    padding: 0 22px;
  }

  .hero {
    padding: 85px 0 65px;
  }

  .hero h1 {
    font-size: 44px;
  }

  .hero p {
    font-size: 13px;
  }

  .stats {
    gap: 8px;
  }

  .stat {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
    padding-left: 12px;
  }

  .stat:first-child {
    padding-left: 0;
  }

  .stat strong {
    font-size: 23px;
  }

  .stat span {
    font-size: 10px;
  }

  .start-section {
    margin: 60px auto;
    padding: 26px 20px;
  }

  .section-heading h2 {
    font-size: 24px;
  }
}
</style>
