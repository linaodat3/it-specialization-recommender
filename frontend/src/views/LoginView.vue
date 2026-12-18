<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { loginUser } from '../http-client'

const router = useRouter()

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const loading = ref(false)

async function handleLogin() {
  errorMessage.value = ''

  if (!email.value.trim() || !password.value) {
    errorMessage.value = 'Please enter your email and password.'
    return
  }

  try {
    loading.value = true

    await loginUser({
      email: email.value,
      password: password.value
    })

    router.push({ name: 'home' })

  } catch (error) {
    errorMessage.value = error.message

  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <form class="auth-card" @submit.prevent="handleLogin">
      <h1>Welcome Back</h1>
      <p class="subtitle">Login to your account</p>

      <label for="email">Email</label>
      <input
        id="email"
        v-model="email"
        type="email"
        placeholder="Enter your email"
        required
      />

      <label for="password">Password</label>
      <input
        id="password"
        v-model="password"
        type="password"
        placeholder="Enter your password"
        required
      />

      <p v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </p>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Logging in...' : 'Login' }}
      </button>

      <p class="switch-link">
        Don't have an account?
        <RouterLink :to="{ name: 'register' }">
          Register
        </RouterLink>
      </p>
    </form>
  </div>
</template>

<style scoped>

.auth-page {
  --bg-main: #0b1120;
  --bg-card: #141e30;
  --blue: #329dff;
  --blue-light: #65baff;
  --pink: #ff4b91;
  --pink-light: #ff79ad;
  --text-main: #f4f7fc;
  --text-muted: #aab8cc;

  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px;
  box-sizing: border-box;
  background:
    radial-gradient(ellipse at 10% 0%, rgba(50, 157, 255, 0.14), transparent 40%),
    radial-gradient(ellipse at 90% 100%, rgba(255, 75, 145, 0.12), transparent 40%),
    var(--bg-main);
  color: var(--text-main);
  font-family: Arial, sans-serif;
}

.auth-card {
  width: 100%;
  max-width: 430px;
  padding: 38px;
  box-sizing: border-box;
  background: linear-gradient(145deg, #17243a, #121c2e);
  border: 1px solid rgba(73, 157, 255, 0.25);
  border-radius: 20px;
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.3);
}

h1 {
  margin: 0 0 10px;
  text-align: center;
  color: var(--text-main);
  font-size: 30px;
  font-weight: 800;
}

.subtitle {
  margin-bottom: 30px;
  text-align: center;
  color: var(--text-muted);
  font-size: 14px;
}

label {
  display: block;
  margin: 17px 0 9px;
  color: #e5edf8;
  font-size: 13px;
  font-weight: 700;
}

input {
  width: 100%;
  padding: 14px;
  box-sizing: border-box;
  color: var(--text-main);
  background: #0e1728;
  border: 1px solid rgba(139, 170, 207, 0.2);
  border-radius: 10px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

input::placeholder {
  color: #74839a;
}

input:focus {
  border-color: var(--blue);
  box-shadow: 0 0 0 3px rgba(50, 157, 255, 0.13);
}

button {
  width: 100%;
  margin-top: 25px;
  padding: 14px;
  color: white;
  background: linear-gradient(110deg, var(--blue), #2678e8);
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s;
}

button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 7px 20px rgba(50, 157, 255, 0.25);
}

button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.error-message {
  color: #ff8da9;
  font-size: 13px;
}

.switch-link {
  margin-top: 25px;
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
}

a {
  color: var(--pink-light);
  font-weight: 700;
  text-decoration: none;
}

a:hover {
  color: var(--pink);
  text-decoration: underline;
}

@media (max-width: 480px) {
  .auth-card {
    padding: 26px 21px;
  }
}
</style>
