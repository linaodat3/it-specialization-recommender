
<script setup>
import { reactive, ref, computed } from 'vue'

const form = reactive({
  experience: '',
  interests: []
})

const errorMessage = ref('')
const successMessage = ref('')

const experienceLabels = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced'
}

const interestOptions = [
  { value: 'web', label: 'Web Development', icon: '🌐' },
  { value: 'ai', label: 'Artificial Intelligence', icon: '🤖' },
  { value: 'data', label: 'Data Science', icon: '📊' },
  { value: 'cybersecurity', label: 'Cybersecurity', icon: '🔐' }
]

const selectedExperience = computed(() => {
  return experienceLabels[form.experience] || ''
})

const selectedInterests = computed(() => {
  return interestOptions.filter(item =>
    form.interests.includes(item.value)
  )
})

function clearMessages() {
  errorMessage.value = ''
  successMessage.value = ''
}

function submitForm() {
  clearMessages()

  if (!form.experience) {
    errorMessage.value = 'Please select your experience level.'
    return
  }

  if (form.interests.length === 0) {
    errorMessage.value = 'Please select at least one interest.'
    return
  }

  successMessage.value =
    'Your preferences have been submitted successfully.'
}

function resetForm() {
  form.experience = ''
  form.interests = []

  clearMessages()
}
</script>

<template>
  <main class="preferences-card">

    <header class="form-header">
    </header>

    <form @submit.prevent="submitForm" @change="clearMessages">

      <!-- Experience Level -->
      <div class="form-group">
        <label for="experience">
          Experience Level
          <span class="required">*</span>
        </label>

        <select
          id="experience"
          v-model="form.experience"
          required
        >
          <option disabled value="">
            Choose your experience level
          </option>

          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      <!-- Interests -->
      <fieldset class="interests-section">
        <legend>
          Choose Your Interests
          <span class="required">*</span>
        </legend>

        <p class="section-description">
          Select one or more areas that interest you.
        </p>

        <div class="interests-grid">

          <label
            v-for="item in interestOptions"
            :key="item.value"
            class="interest-option"
            :class="{
              selected: form.interests.includes(item.value)
            }"
          >
            <input
              v-model="form.interests"
              type="checkbox"
              :value="item.value"
            />

            <span class="interest-icon">
              {{ item.icon }}
            </span>

            <span class="interest-name">
              {{ item.label }}
            </span>

            <span
              v-if="form.interests.includes(item.value)"
              class="check-icon"
              aria-hidden="true"
            >
              ✓
            </span>
          </label>

        </div>

        <p class="selection-count">
          {{ form.interests.length }} interest(s) selected
        </p>
      </fieldset>

      <!-- Error Message -->
      <div
        v-if="errorMessage"
        class="message error-message"
        role="alert"
      >
        <span>⚠</span>
        {{ errorMessage }}
      </div>

      <!-- Success Message -->
      <div
        v-if="successMessage"
        class="message success-message"
        role="status"
      >
        <span>✓</span>
        {{ successMessage }}
      </div>

      <!-- Actions -->
      <div class="form-actions">

        <button type="submit" class="submit-button">
          Submit Preferences
          <span>→</span>
        </button>

        <button
          type="button"
          class="reset-button"
          @click="resetForm"
        >
          Reset Form
        </button>

      </div>

    </form>

    <!-- Submitted Data -->
    <section
      v-if="successMessage"
      class="results-section"
      aria-live="polite"
    >
      <h2>Your Submitted Preferences</h2>

      <div class="result-item">
        <span class="result-label">Experience Level</span>
        <span class="result-value">
          {{ selectedExperience }}
        </span>
      </div>

      <div class="result-item">
        <span class="result-label">Selected Interests</span>

        <div class="selected-interests">
          <span
            v-for="item in selectedInterests"
            :key="item.value"
            class="interest-tag"
          >
            {{ item.icon }} {{ item.label }}
          </span>
        </div>
      </div>

    </section>

  </main>
</template>

<style scoped>
.preferences-card {
  --background: #101827;
  --dark: #090D16;
  --blue: #008ED6;
  --pink: #FF2D95;
  --text: #EAF2FF;
  --muted: #A8B9D6;
  --border: #203B5C;

  width: 100%;
  max-width: 650px;
  box-sizing: border-box;
  margin: 40px auto;
  padding: 30px;

  color: var(--text);
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: 20px;

  box-shadow: 0 0 30px rgba(0, 142, 214, 0.12);
}

.form-header {
  text-align: center;
  margin-bottom: 32px;
}

.header-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  margin-bottom: 14px;

  color: white;
  background: linear-gradient(135deg, var(--blue), var(--pink));
  border-radius: 14px;
  font-size: 25px;
}

.form-header h1 {
  margin: 0 0 12px;
  font-size: 1.8rem;
  font-weight: 800;
}

.form-header p,
.section-description {
  color: var(--muted);
  line-height: 1.6;
}

.form-group {
  margin-bottom: 28px;
}

.form-group > label,
.interests-section legend {
  display: block;
  margin-bottom: 12px;
  font-weight: 700;
  font-size: 1rem;
}

.required {
  color: var(--pink);
}

select {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 14px;

  color: var(--text);
  background: var(--dark);
  border: 1px solid var(--border);
  border-radius: 10px;

  font: inherit;
  cursor: pointer;
}

select:focus-visible,
button:focus-visible,
.interest-option:focus-within {
  outline: 2px solid var(--blue);
  outline-offset: 3px;
}

.interests-section {
  min-width: 0;
  margin: 0 0 26px;
  padding: 20px;

  background: var(--dark);
  border: 1px solid var(--border);
  border-radius: 14px;
}

.interests-section legend {
  padding: 0 8px;
}

.section-description {
  margin: 0 0 18px;
  font-size: 0.9rem;
}

.interests-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.interest-option {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;

  min-height: 58px;
  padding: 12px;

  color: var(--muted);
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: 10px;

  cursor: pointer;
  transition: 0.2s ease;
}

.interest-option:hover {
  border-color: var(--blue);
  transform: translateY(-2px);
}

.interest-option.selected {
  color: var(--text);
  background: rgba(0, 142, 214, 0.12);
  border-color: var(--pink);
}

.interest-option input {
  width: 17px;
  height: 17px;
  accent-color: var(--pink);
  cursor: pointer;
}

.interest-icon {
  font-size: 20px;
}

.interest-name {
  font-size: 0.9rem;
  font-weight: 600;
}

.check-icon {
  margin-left: auto;
  color: var(--pink);
  font-weight: 800;
}

.selection-count {
  margin: 18px 0 0;
  color: var(--muted);
  font-size: 0.85rem;
}

.message {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 18px 0;
  padding: 14px;
  border-radius: 10px;
  line-height: 1.5;
}

.error-message {
  color: #FF8B8B;
  background: rgba(255, 80, 80, 0.08);
  border: 1px solid rgba(255, 80, 80, 0.3);
}

.success-message {
  color: #5DE6C1;
  background: rgba(20, 184, 166, 0.08);
  border: 1px solid rgba(20, 184, 166, 0.3);
}

.form-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.submit-button,
.reset-button {
  width: 100%;
  padding: 14px;
  border-radius: 10px;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s ease;
}

.submit-button {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;

  color: white;
  background: linear-gradient(100deg, var(--blue), var(--pink));
  border: none;
}

.submit-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(255, 45, 149, 0.25);
}

.reset-button {
  color: var(--muted);
  background: transparent;
  border: 1px solid var(--border);
}

.reset-button:hover {
  color: white;
  border-color: var(--blue);
}

.results-section {
  margin-top: 28px;
  padding: 20px;

  background: var(--dark);
  border: 1px solid var(--border);
  border-radius: 14px;
}

.results-section h2 {
  margin: 0 0 20px;
  color: var(--blue);
  font-size: 1.2rem;
}

.result-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 18px;
}

.result-label {
  color: var(--muted);
  font-size: 0.9rem;
}

.result-value {
  font-weight: 700;
}

.selected-interests {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
}

.interest-tag {
  padding: 8px 12px;
  color: var(--text);
  background: rgba(0, 142, 214, 0.12);
  border: 1px solid var(--border);
  border-radius: 20px;
  font-size: 0.85rem;
}

@media (max-width: 640px) {
  .preferences-card {
    margin: 20px auto;
    padding: 20px 16px;
  }

  .form-header h1 {
    font-size: 1.45rem;
  }

  .interests-grid {
    grid-template-columns: 1fr;
  }
}
</style>
