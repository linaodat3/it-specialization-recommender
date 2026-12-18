<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import SpecializationForm from '../components/SpecializationForm.vue'

const projectTitle = ref('IT Specialization Recommender')
const userName = ref('')
const errorMessage = ref('')

const router = useRouter()

function startQuiz() {
  if (!userName.value.trim()) {
    errorMessage.value = 'Please enter your name before starting the quiz.'
    return
  }

  errorMessage.value = ''
  router.push({ name: 'quiz' })
}
</script>

<template>
  <div class="home-page">
<h1>{{ projectTitle }}</h1>
    <label for="userName">Enter your name:</label>

    <input
      id="userName"
      v-model="userName"
      placeholder="Your name"
    />

    <p>{{ userName }}</p>

    <RouterLink :to="{ name: 'quiz' }">
      Start quiz
    </RouterLink>

    <SpecializationForm />
  </div>
</template>

<style scoped>
.home-page {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 40px 24px;
  background: #090D16;
  color: #EAF2FF;
  font-family: Arial, sans-serif;
}


.home-page > h1 {
  max-width: 800px;
  margin: 0 auto 24px;
  text-align: center;
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 800;
  letter-spacing: -1px;
  color: #EAF2FF;
  text-shadow:
    0 0 5px rgba(255, 45, 149, 0.9),
    0 0 12px rgba(255, 45, 149, 0.7),
    0 0 24px rgba(255, 45, 149, 0.45),
    0 0 42px rgba(255, 45, 149, 0.2);
}


.home-page > label {
  display: block;
  max-width: 600px;
  margin: 0 auto 8px;
  color: #A8B9D6;
}

.home-page > input {
  display: block;
  width: 100%;
  max-width: 600px;
  box-sizing: border-box;
  margin: 0 auto 18px;
  padding: 13px 15px;
  color: #EAF2FF;
  background: #101827;
  border: 1px solid #203B5C;
  border-radius: 9px;
}

.home-page > input:focus {
  outline: none;
  border-color: #008ED6;
  box-shadow: 0 0 0 3px rgba(0, 142, 214, 0.18);
}

.home-page > p {
  max-width: 600px;
  margin: 0 auto 18px;
  color: #FF2D95;
}

.home-page > a {
  display: block;
  width: fit-content;
  margin: 0 auto 36px;
  padding: 12px 26px;
  color: white;
  background: #008ED6;
  border-radius: 9px;
  text-decoration: none;
  font-weight: 700;
  transition: background 0.2s, transform 0.2s;
}

.home-page > a:hover {
  background: #0075B5;
  transform: translateY(-2px);
}

.home-page > a:focus-visible {
  outline: 2px solid #FF2D95;
  outline-offset: 4px;
}

@media (max-width: 640px) {
  .home-page {
    padding: 28px 12px;
  }
}

.error-message {
  color: #FF2D95;
  text-align: center;
  text-shadow: 0 0 8px rgba(255, 45, 149, 0.3);
}

</style>
