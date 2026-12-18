
<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import {
  getSpecializations,
  createSpecialization,
  updateSpecialization,
  deleteSpecialization
} from '../http-client.js'

const router = useRouter()

const specializations = ref([])
const loading = ref(true)
const error = ref('')
const success = ref('')

const newName = ref('')
const newSkills = ref('')
const creating = ref(false)

const editingId = ref(null)
const deletingId = ref(null)

// Load specializations
async function loadSpecializations() {
  loading.value = true
  error.value = ''

  try {
    const response = await getSpecializations()

    specializations.value = Array.isArray(response)
      ? response
      : []

    console.log('Loaded specializations:', specializations.value)

  } catch (err) {
    console.error('Loading specializations failed:', err)
    error.value = err.message || 'Failed to load specializations.'
  } finally {
    loading.value = false
  }
}

// Open specialization details
async function openSpecialization(specialization) {
  console.log('Selected specialization:', specialization)

  if (!specialization || !specialization._id) {
    console.error('Specialization ID is missing:', specialization)
    error.value = 'Cannot open this specialization: ID is missing.'
    return
  }

  const specializationId = String(specialization._id)

  console.log('Specialization ID:', specializationId)

  try {
    const result = await router.push({
      name: 'specialization-details',
      params: {
        slug: specializationId
      }
    })

    console.log('Navigation result:', result)
    console.log('Current route:', router.currentRoute.value.fullPath)

  } catch (err) {
    console.error('Navigation failed:', err)
    error.value = err.message || 'Could not open specialization details.'
  }
}

// Keyboard accessibility
function handleCardKeydown(event, specialization) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    openSpecialization(specialization)
  }
}

// Prepare editing
function prepareEdit(specialization) {
  editingId.value = specialization._id
  newName.value = specialization.name
  newSkills.value = Array.isArray(specialization.skills)
    ? specialization.skills.join(', ')
    : ''

  success.value = ''
  error.value = ''

  document.querySelector('.add-section')?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  })
}

// Cancel editing
function cancelEdit() {
  editingId.value = null
  newName.value = ''
  newSkills.value = ''
}

// Add or update specialization
async function saveSpecialization() {
  error.value = ''
  success.value = ''

  const name = newName.value.trim()

  const skills = newSkills.value
    .split(',')
    .map(skill => skill.trim())
    .filter(skill => skill !== '')

  if (!name || skills.length === 0) {
    error.value = 'Please enter a name and at least one skill.'
    return
  }

  creating.value = true

  const wasEditing = Boolean(editingId.value)

  try {
    if (wasEditing) {
      await updateSpecialization(editingId.value, {
        name,
        skills
      })
    } else {
      await createSpecialization({
        name,
        skills
      })
    }

    cancelEdit()
    await loadSpecializations()

    success.value = wasEditing
      ? 'Specialization updated successfully!'
      : 'Specialization added successfully!'

  } catch (err) {
    console.error('Saving specialization failed:', err)
    error.value = err.message || 'Something went wrong.'
  } finally {
    creating.value = false
  }
}

// Delete specialization
async function removeSpecialization(specialization) {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${specialization.name}?`
  )

  if (!confirmed) return

  error.value = ''
  success.value = ''
  deletingId.value = specialization._id

  try {
    await deleteSpecialization(specialization._id)

    if (editingId.value === specialization._id) {
      cancelEdit()
    }

    await loadSpecializations()

    success.value = 'Specialization deleted successfully!'

  } catch (err) {
    console.error('Deleting specialization failed:', err)
    error.value = err.message || 'Failed to delete specialization.'
  } finally {
    deletingId.value = null
  }
}

onMounted(loadSpecializations)
</script>

<template>
  <main class="specializations-page">
    <div class="page-container">

      <!-- Page Header -->
      <header class="page-header">
        <p class="eyebrow">YOUR CAREER JOURNEY</p>

        <h1>IT Specializations</h1>

        <p class="header-description">
          Explore different technology fields, discover essential skills,
          and choose the learning path that matches your interests.
        </p>

        <div class="header-decoration">✦</div>
      </header>

      <!-- Add / Edit Section -->
      <section class="add-section">
        <div class="section-heading">
          <div>
            <span class="section-label">
              {{ editingId ? 'UPDATE SPECIALIZATION' : 'PERSONALIZE YOUR JOURNEY' }}
            </span>

            <h2>
              {{ editingId ? 'Edit Specialization' : 'Add New Specialization' }}
            </h2>
          </div>

          <div class="heading-icon">
            {{ editingId ? '✎' : '+' }}
          </div>
        </div>

        <form @submit.prevent="saveSpecialization">
          <div class="form-group">
            <label for="specialization-name">
              Specialization Name
            </label>

            <input
              id="specialization-name"
              v-model="newName"
              type="text"
              placeholder="e.g. Web Development"
              required
            />
          </div>

          <div class="form-group">
            <label for="specialization-skills">
              Essential Skills
            </label>

            <input
              id="specialization-skills"
              v-model="newSkills"
              type="text"
              placeholder="e.g. HTML, CSS, JavaScript"
              required
            />

            <small>Separate skills using commas.</small>
          </div>

          <div class="form-actions">
            <button
              type="submit"
              class="primary-button"
              :disabled="creating"
            >
              {{
                creating
                  ? 'Saving...'
                  : editingId
                    ? 'Save Changes'
                    : 'Add Specialization'
              }}
            </button>

            <button
              v-if="editingId"
              type="button"
              class="secondary-button"
              @click="cancelEdit"
            >
              Cancel
            </button>
          </div>
        </form>
      </section>

      <!-- Notifications -->
      <transition name="fade">
        <div v-if="success" class="message success">
          <span>✓</span>
          {{ success }}
        </div>
      </transition>

      <transition name="fade">
        <div v-if="error" class="message error">
          <span>!</span>
          {{ error }}
        </div>
      </transition>

      <!-- Loading -->
      <div v-if="loading" class="status-card">
        <div class="loader"></div>
        <p>Loading specializations...</p>
      </div>

      <!-- Specializations List -->
      <section
        v-else-if="specializations.length"
        class="specializations-section"
      >
        <div class="list-header">
          <div>
            <p class="eyebrow">EXPLORE YOUR OPTIONS</p>
            <h2>Choose Your Specialization</h2>
          </div>

          <span class="count-badge">
            {{ specializations.length }} Fields
          </span>
        </div>

        <p class="instruction">
          Select a specialization card to explore its details and learning plan.
        </p>

        <div class="specializations-list">
          <article
            v-for="specialization in specializations"
            :key="specialization._id"
            class="specialization-card"
            role="link"
            tabindex="0"
            :aria-label="`Open ${specialization.name} details`"
            @click="openSpecialization(specialization)"
            @keydown="handleCardKeydown($event, specialization)"
          >
            <div class="card-top">
              <div class="specialization-icon">✦</div>
              <span class="card-arrow">↗</span>
            </div>

            <h3>{{ specialization.name }}</h3>

            <p class="card-description">
              Build your knowledge and develop practical skills
              in {{ specialization.name }}.
            </p>

            <div class="skills-section">
              <h4>Essential Skills</h4>

              <div
                v-if="specialization.skills?.length"
                class="skills-list"
              >
                <span
                  v-for="(skill, index) in specialization.skills"
                  :key="index"
                  class="skill-tag"
                >
                  {{ skill }}
                </span>
              </div>

              <p v-else class="empty-message">
                No skills added yet.
              </p>
            </div>

            <div class="card-footer">
              <span>Explore Specialization</span>
              <span>→</span>
            </div>

            <div class="card-actions">
              <button
                type="button"
                class="edit-button"
                @click.stop="prepareEdit(specialization)"
              >
                ✎ Edit
              </button>

              <button
                type="button"
                class="delete-button"
                :disabled="deletingId === specialization._id"
                @click.stop="removeSpecialization(specialization)"
              >
                {{
                  deletingId === specialization._id
                    ? 'Deleting...'
                    : 'Delete'
                }}
              </button>
            </div>
          </article>
        </div>
      </section>

      <!-- Empty State -->
      <div v-else class="status-card empty-state">
        <div class="empty-icon">✦</div>
        <h2>No Specializations Found</h2>
        <p>Start by adding your first IT specialization.</p>
      </div>

      <footer class="page-footer">
        <span>YOUR CAREER JOURNEY</span>
        <p>Learn. Build. Grow.</p>
      </footer>

    </div>
  </main>
</template>

<style scoped>
.specializations-page {
  --bg-main: #0b1120;
  --bg-card: #141e30;
  --bg-card-hover: #19263b;
  --bg-input: #0e1728;
  --blue: #329dff;
  --blue-light: #65baff;
  --pink: #ff4b91;
  --pink-light: #ff79ad;
  --text-main: #f4f7fc;
  --text-muted: #aab8cc;
  --border: rgba(73, 157, 255, 0.2);

  min-height: 100vh;
  padding: 45px 20px;
  background:
    radial-gradient(ellipse at 10% 0%, rgba(50, 157, 255, 0.12), transparent 35%),
    radial-gradient(ellipse at 90% 20%, rgba(255, 75, 145, 0.09), transparent 32%),
    var(--bg-main);
  color: var(--text-main);
}

.page-container {
  max-width: 1050px;
  margin: 0 auto;
}

/* Header */
.page-header {
  position: relative;
  margin-bottom: 42px;
  padding: 15px 0;
}

.eyebrow,
.section-label {
  color: var(--blue-light);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 2px;
}

.page-header h1 {
  margin: 10px 0;
  color: var(--text-main);
  font-size: clamp(30px, 5vw, 42px);
  font-weight: 800;
}

.header-description {
  max-width: 650px;
  color: var(--text-muted);
  line-height: 1.8;
}

.header-decoration {
  position: absolute;
  right: 25px;
  top: 20px;
  color: var(--pink);
  font-size: 65px;
  opacity: 0.75;
  text-shadow: 0 0 25px rgba(255, 75, 145, 0.35);
}

/* Add / Edit Section */
.add-section {
  padding: 30px;
  margin-bottom: 30px;
  background: linear-gradient(145deg, #17243a, #121c2e);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
}

.section-heading h2,
.list-header h2 {
  margin: 8px 0 0;
  color: var(--text-main);
  font-size: 22px;
  font-weight: 750;
}

.heading-icon,
.specialization-icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: rgba(50, 157, 255, 0.13);
  border: 1px solid rgba(50, 157, 255, 0.22);
  color: var(--blue-light);
  font-size: 25px;
}

form {
  display: flex;
  flex-direction: column;
  gap: 17px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.form-group label {
  color: #e5edf8;
  font-size: 13px;
  font-weight: 700;
}

input {
  box-sizing: border-box;
  width: 100%;
  padding: 14px 15px;
  border: 1px solid rgba(139, 170, 207, 0.2);
  border-radius: 10px;
  background: var(--bg-input);
  color: var(--text-main);
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

input:focus {
  border-color: var(--blue);
  box-shadow: 0 0 0 3px rgba(50, 157, 255, 0.13);
}

input::placeholder {
  color: #74839a;
}

.form-group small {
  color: #8292a9;
  font-size: 11px;
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.primary-button,
.secondary-button {
  display: inline-block;
  padding: 13px 22px;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s;
}

.primary-button {
  background: linear-gradient(110deg, var(--blue), #2678e8);
  color: white;
  box-shadow: 0 5px 18px rgba(50, 157, 255, 0.2);
}

.secondary-button {
  background: rgba(255, 75, 145, 0.12);
  border: 1px solid rgba(255, 75, 145, 0.25);
  color: var(--pink-light);
}

.primary-button:hover,
.secondary-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 7px 20px rgba(50, 157, 255, 0.18);
}

button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* Messages */
.message {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 17px;
  margin: 15px 0;
  border-radius: 12px;
  font-size: 13px;
}

.success {
  color: #77e0ac;
  background: rgba(46, 190, 125, 0.1);
  border: 1px solid rgba(46, 190, 125, 0.25);
}

.error {
  color: #ff8da9;
  background: rgba(255, 75, 110, 0.1);
  border: 1px solid rgba(255, 75, 110, 0.25);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Specializations List */
.specializations-section {
  margin-top: 45px;
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.count-badge {
  padding: 8px 15px;
  border-radius: 30px;
  background: rgba(50, 157, 255, 0.12);
  border: 1px solid rgba(50, 157, 255, 0.22);
  color: var(--blue-light);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.instruction {
  margin: 12px 0 22px;
  color: var(--text-muted);
  font-size: 13px;
  line-height: 1.7;
}

/* Specialization Cards */
.specializations-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(245px, 1fr));
  gap: 22px;
}

.specialization-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 24px;
  background: linear-gradient(145deg, #17243a, #121c2e);
  border: 1px solid var(--border);
  border-radius: 18px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.17);
  cursor: pointer;
  outline: none;
  transition:
    transform 0.25s ease,
    border-color 0.25s ease,
    background 0.25s ease,
    box-shadow 0.25s ease;
}

.specialization-card:hover,
.specialization-card:focus-visible {
  transform: translateY(-5px);
  background: var(--bg-card-hover);
  border-color: rgba(50, 157, 255, 0.6);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.25);
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22px;
}

.card-arrow {
  color: var(--pink);
  font-size: 23px;
  transition: transform 0.2s;
}

.specialization-card:hover .card-arrow {
  transform: translate(3px, -3px);
}

.specialization-card h3 {
  margin: 0 0 10px;
  color: var(--text-main);
  font-size: 22px;
  font-weight: 750;
}

.card-description {
  min-height: 45px;
  margin: 0 0 22px;
  color: var(--text-muted);
  font-size: 13px;
  line-height: 1.7;
}

.skills-section {
  margin-top: auto;
}

.skills-section h4 {
  margin: 0 0 13px;
  color: var(--blue-light);
  font-size: 13px;
}

.skills-list {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
}

.skill-tag {
  padding: 8px 12px;
  border-radius: 30px;
  background: rgba(50, 157, 255, 0.1);
  border: 1px solid rgba(50, 157, 255, 0.17);
  color: #9bcfff;
  font-size: 12px;
  font-weight: 600;
}

.empty-message {
  color: #8292a9;
  font-size: 12px;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 25px;
  padding-top: 18px;
  border-top: 1px solid rgba(139, 170, 207, 0.15);
  color: var(--blue-light);
  font-size: 13px;
  font-weight: 700;
}

.card-footer span:last-child {
  color: var(--pink);
  font-size: 20px;
}

.card-actions {
  display: flex;
  gap: 10px;
  margin-top: 17px;
}

.card-actions button {
  flex: 1;
  padding: 10px;
  border: 1px solid transparent;
  border-radius: 9px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
  transition: transform 0.2s, opacity 0.2s;
}

.card-actions button:hover:not(:disabled) {
  transform: translateY(-2px);
  opacity: 0.9;
}

.edit-button {
  background: rgba(50, 157, 255, 0.12);
  border-color: rgba(50, 157, 255, 0.2) !important;
  color: var(--blue-light);
}

.delete-button {
  background: rgba(255, 75, 145, 0.1);
  border-color: rgba(255, 75, 145, 0.2) !important;
  color: var(--pink-light);
}

/* Loading / Empty */
.status-card {
  padding: 35px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: var(--bg-card);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.17);
  text-align: center;
  color: var(--text-muted);
}

.loader {
  width: 35px;
  height: 35px;
  margin: 0 auto 15px;
  border: 4px solid rgba(50, 157, 255, 0.15);
  border-top-color: var(--pink);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.empty-icon {
  color: var(--pink);
  font-size: 42px;
}

.empty-state h2 {
  color: var(--text-main);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Footer */
.page-footer {
  margin-top: 55px;
  padding-top: 25px;
  border-top: 1px solid rgba(139, 170, 207, 0.15);
  text-align: center;
}

.page-footer span {
  color: var(--blue-light);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
}

.page-footer p {
  color: var(--text-muted);
  font-size: 13px;
}

/* Responsive */
@media (max-width: 600px) {
  .specializations-page {
    padding: 25px 14px;
  }

  .header-decoration {
    right: 5px;
    font-size: 42px;
  }

  .add-section {
    padding: 21px;
  }

  .specializations-list {
    grid-template-columns: 1fr;
  }

  .list-header {
    align-items: flex-start;
  }

  .card-description {
    min-height: auto;
  }

  .form-actions {
    flex-direction: column;
  }

  .primary-button,
  .secondary-button {
    text-align: center;
  }
}
</style>
