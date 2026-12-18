<script setup>
import { reactive, ref } from 'vue'

const form = reactive({
  name: '',
  experience: '',
  interests: []
})

const errorMessage = ref('')
const successMessage = ref('')

function submitForm() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!form.name.trim()) {
    errorMessage.value = 'Please enter your name.'
    return
  }

  if (!form.experience) {
    errorMessage.value = 'Please select your experience level.'
    return
  }

  if (form.interests.length === 0) {
    errorMessage.value = 'Please select at least one interest.'
    return
  }

  successMessage.value =
    `Thank you, ${form.name}! Your preferences have been saved.`
}
</script>

<template>
  <main>
    <h1>IT Specialization Preferences</h1>

    <form @submit.prevent="submitForm">
      <div>
        <label for="name">Your name:</label>
        <input
          id="name"
          v-model="form.name"
          type="text"
          placeholder="Enter your name"
          required
        />
      </div>

      <div>
        <label for="experience">Experience level:</label>
        <select
          id="experience"
          v-model="form.experience"
          required
        >
          <option disabled value="">Choose your level</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      <fieldset>
        <legend>Choose your interests:</legend>

        <label>
          <input
            v-model="form.interests"
            type="checkbox"
            value="web"
          />
          Web Development
        </label>

        <label>
          <input
            v-model="form.interests"
            type="checkbox"
            value="ai"
          />
          Artificial Intelligence
        </label>

        <label>
          <input
            v-model="form.interests"
            type="checkbox"
            value="data"
          />
          Data Science
        </label>

        <label>
          <input
            v-model="form.interests"
            type="checkbox"
            value="cybersecurity"
          />
          Cybersecurity
        </label>
      </fieldset>

      <p v-if="errorMessage" role="alert">
        {{ errorMessage }}
      </p>

      <p v-if="successMessage" role="status">
        {{ successMessage }}
      </p>

      <button type="submit">Submit Preferences</button>
    </form>

    <section v-if="successMessage">
      <h2>Your Submitted Data</h2>
      <p>Name: {{ form.name }}</p>
      <p>Experience: {{ form.experience }}</p>
      <p>Interests: {{ form.interests.join(', ') }}</p>
    </section>
  </main>
</template>

<style scoped>
main {
  --jet-black: #090D16;
  --cerulean-blue: #008ED6;
  --neon-rose: #FF2D95;
  --text-primary: #EAF2FF;
  --text-secondary: #A8B9D6;
  --card-bg: #101827;
  --border-color: #203B5C;

  max-width: 600px;
  margin: 40px auto;
  padding: 28px;
  color: var(--text-primary);
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 18px;
  box-shadow: 0 0 28px rgba(0, 142, 214, 0.12);
}

h1,
h2,
legend {
  color: var(--text-primary);
}

h1 {
  font-size: 1.8rem;
  margin-bottom: 28px;
}

form > div {
  margin-bottom: 22px;
}

label,
legend {
  font-weight: 600;
}

input[type="text"],
select {
  display: block;
  width: 100%;
  box-sizing: border-box;
  margin-top: 9px;
  padding: 13px;
  color: var(--text-primary);
  background: var(--jet-black);
  border: 1px solid var(--border-color);
  border-radius: 9px;
  font: inherit;
  transition: border-color 0.2s, box-shadow 0.2s;
}

input::placeholder {
  color: var(--text-secondary);
}

input:focus,
select:focus {
  outline: none;
  border-color: var(--cerulean-blue);
  box-shadow: 0 0 0 3px rgba(0, 142, 214, 0.18);
}

select option {
  background: var(--jet-black);
  color: var(--text-primary);
}

fieldset {
  display: grid;
  gap: 14px;
  margin: 24px 0;
  padding: 18px;
  background: var(--jet-black);
  border: 1px solid var(--border-color);
  border-radius: 12px;
}

fieldset legend {
  padding: 0 6px;
}

fieldset label {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-secondary);
  cursor: pointer;
}

input[type="checkbox"] {
  width: 17px;
  height: 17px;
  accent-color: var(--neon-rose);
  cursor: pointer;
}

button {
  width: 100%;
  padding: 14px;
  color: white;
  background: var(--neon-rose);
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(255, 45, 149, 0.3);
}

button:focus-visible {
  outline: 2px solid var(--cerulean-blue);
  outline-offset: 4px;
}

p[role="alert"] {
  color: #FF8B8B;
  margin: 14px 0;
}

p[role="status"] {
  padding: 12px;
  color: #5DE6C1;
  background: rgba(20, 184, 166, 0.08);
  border: 1px solid rgba(20, 184, 166, 0.3);
  border-radius: 9px;
}

section {
  margin-top: 24px;
  padding: 18px;
  background: var(--jet-black);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  overflow-wrap: anywhere;
}

section h2 {
  color: var(--cerulean-blue);
  font-size: 1.2rem;
}

@media (max-width: 640px) {
  main {
    margin: 20px 12px;
    padding: 20px 16px;
  }

  h1 {
    font-size: 1.5rem;
  }
}
</style>
