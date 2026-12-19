
<script setup>
import { ref, computed, onMounted } from 'vue'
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
const isFormOpen = ref(false)
const searchQuery = ref('')

const filteredSpecializations = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  if (!query) return specializations.value

  return specializations.value.filter(item => {
    const name = String(item.name || '').toLowerCase()
    const skills = Array.isArray(item.skills)
      ? item.skills.join(' ').toLowerCase()
      : ''

    return name.includes(query) || skills.includes(query)
  })
})

function getSpecializationIcon(name = '') {
  const value = name.toLowerCase()

  if (value.includes('cyber') || value.includes('security')) return '🛡️'
  if (value.includes('data')) return '📊'
  if (value.includes('artificial') || value.includes('intelligence')) return '🧠'
  if (value.includes('test') || value.includes('quality')) return '🧪'

  return '💻'
}

async function loadSpecializations() {
  loading.value = true
  error.value = ''

  try {
    const response = await getSpecializations()
    specializations.value = Array.isArray(response) ? response : []
  } catch (err) {
    error.value = err.message || 'Failed to load specializations.'
  } finally {
    loading.value = false
  }
}

async function openSpecialization(specialization) {
  if (!specialization?._id) return

  await router.push({
    name: 'specialization-details',
    params: { slug: String(specialization._id) }
  })
}

function resetForm() {
  newName.value = ''
  newSkills.value = ''
  editingId.value = null
}

function toggleForm() {
  if (isFormOpen.value) {
    isFormOpen.value = false
    resetForm()
    return
  }

  isFormOpen.value = true
  error.value = ''
  success.value = ''
}

function prepareEdit(item) {
  editingId.value = item._id
  newName.value = item.name || ''
  newSkills.value = Array.isArray(item.skills)
    ? item.skills.join(', ')
    : ''

  isFormOpen.value = true
  error.value = ''
  success.value = ''

  document.querySelector('.editor-section')?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  })
}

function cancelForm() {
  isFormOpen.value = false
  resetForm()
}

async function saveSpecialization() {
  error.value = ''
  success.value = ''

  const name = newName.value.trim()

  const skills = [...new Set(
    newSkills.value
      .split(',')
      .map(skill => skill.trim())
      .filter(Boolean)
  )]

  if (!name || skills.length === 0) {
    error.value = 'Enter a name and at least one skill.'
    return
  }

  if (name.length > 60) {
    error.value = 'Name must be 60 characters or less.'
    return
  }

  creating.value = true
  const wasEditing = Boolean(editingId.value)

  try {
    if (wasEditing) {
      await updateSpecialization(editingId.value, { name, skills })
    } else {
      await createSpecialization({ name, skills })
    }

    cancelForm()
    await loadSpecializations()

    success.value = wasEditing
      ? 'Specialization updated.'
      : 'Specialization added.'
  } catch (err) {
    error.value = err.message || 'Something went wrong.'
  } finally {
    creating.value = false
  }
}

async function removeSpecialization(item) {
  if (!window.confirm(`Delete "${item.name}"?`)) return

  error.value = ''
  success.value = ''
  deletingId.value = item._id

  try {
    await deleteSpecialization(item._id)

    if (editingId.value === item._id) {
      cancelForm()
    }

    await loadSpecializations()
    success.value = 'Specialization deleted.'
  } catch (err) {
    error.value = err.message || 'Failed to delete.'
  } finally {
    deletingId.value = null
  }
}

onMounted(loadSpecializations)
</script>

<template>
  <main class="specializations-page">
    <div class="page-container">

      <header class="page-header">
        <div>
          <span class="eyebrow">YOUR CAREER JOURNEY</span>
          <h1>IT <span>Specializations</span></h1>
          <p>Explore fields and choose your learning path.</p>
        </div>

        <button class="add-button" @click="toggleForm">
          {{ isFormOpen ? 'Close' : '+ Add Specialization' }}
        </button>
      </header>

      <div v-if="success" class="message success" role="status">
        {{ success }}
        <button @click="success = ''" aria-label="Dismiss">×</button>
      </div>

      <div v-if="error" class="message error" role="alert">
        {{ error }}
        <button @click="error = ''" aria-label="Dismiss">×</button>
      </div>

      <section v-if="isFormOpen" class="editor-section">
        <h2>{{ editingId ? 'Edit Specialization' : 'New Specialization' }}</h2>

        <form @submit.prevent="saveSpecialization">
          <label for="specialization-name">Name</label>
          <input
            id="specialization-name"
            v-model="newName"
            type="text"
            maxlength="60"
            placeholder="e.g. Web Development"
            required
          />

          <label for="specialization-skills">Skills</label>
          <input
            id="specialization-skills"
            v-model="newSkills"
            type="text"
            placeholder="HTML, CSS, JavaScript"
            required
          />
          <small>Separate skills with commas.</small>

          <div class="form-actions">
            <button type="submit" class="primary-button" :disabled="creating">
              {{ creating ? 'Saving...' : editingId ? 'Save Changes' : 'Add' }}
            </button>

            <button
              type="button"
              class="cancel-button"
              :disabled="creating"
              @click="cancelForm"
            >
              Cancel
            </button>
          </div>
        </form>
      </section>

      <section class="specializations-section">
        <div class="section-heading">
          <div>
            <h2>Explore Fields</h2>
            <p>{{ specializations.length }} available specializations</p>
          </div>
        </div>

        <div v-if="!loading && specializations.length" class="search-box">
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Search specializations or skills..."
            aria-label="Search specializations"
          />
          <button
            v-if="searchQuery"
            @click="searchQuery = ''"
            aria-label="Clear search"
          >
            ×
          </button>
        </div>

        <div v-if="loading" class="status">
          Loading specializations...
        </div>

        <div v-else-if="error && !specializations.length" class="status">
          <p>Couldn't load specializations.</p>
          <button class="primary-button" @click="loadSpecializations">
            Try Again
          </button>
        </div>

        <div v-else-if="filteredSpecializations.length" class="specializations-grid">
          <article
            v-for="item in filteredSpecializations"
            :key="item._id"
            class="specialization-card"
          >
            <div class="card-heading">
              <span class="card-icon">
                {{ getSpecializationIcon(item.name) }}
              </span>
              <h3>{{ item.name }}</h3>
            </div>

            <div class="skills-list">
              <span
                v-for="(skill, index) in item.skills || []"
                :key="`${item._id}-${index}`"
                class="skill-tag"
              >
                {{ skill }}
              </span>

              <span v-if="!item.skills?.length" class="no-skills">
                No skills added
              </span>
            </div>

            <button
              class="explore-button"
              @click="openSpecialization(item)"
            >
              Explore Learning Path →
            </button>

            <div class="card-actions">
              <button class="edit-button" @click="prepareEdit(item)">
                Edit
              </button>

              <button
                class="delete-button"
                :disabled="deletingId === item._id"
                @click="removeSpecialization(item)"
              >
                {{ deletingId === item._id ? 'Deleting...' : 'Delete' }}
              </button>
            </div>
          </article>
        </div>

        <div v-else class="status">
          {{ specializations.length ? 'No matching results.' : 'No specializations yet.' }}
        </div>
      </section>

    </div>
  </main>
</template>

<style scoped>
.specializations-page {
  --bg: #090e19;
  --surface: #111b2b;
  --blue: #329dff;
  --blue-light: #83c5ff;
  --pink: #ff4b91;
  --text: #f4f7fc;
  --muted: #9baec5;
  --border: rgba(123, 164, 211, 0.15);

  min-height: 100vh;
  padding: 35px 22px;
  color: var(--text);
  background:
    radial-gradient(ellipse at top left, rgba(50,157,255,.08), transparent 35%),
    var(--bg);
}

.page-container {
  max-width: 1080px;
  margin: auto;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 32px;
}

.eyebrow {
  color: var(--blue-light);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
}

.page-header h1 {
  margin: 10px 0;
  font-size: clamp(28px, 4vw, 40px);
}

.page-header h1 span {
  color: var(--blue-light);
}

.page-header p,
.section-heading p {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}

.add-button,
.primary-button {
  padding: 11px 16px;
  border: 0;
  border-radius: 9px;
  background: var(--blue);
  color: white;
  font-weight: 700;
  cursor: pointer;
}

.editor-section {
  padding: 22px;
  margin-bottom: 35px;
  border: 1px solid var(--border);
  border-radius: 13px;
  background: var(--surface);
}

.editor-section h2,
.section-heading h2 {
  margin: 0 0 17px;
  font-size: 19px;
}

.editor-section form {
  display: grid;
  gap: 10px;
}

.editor-section label {
  font-size: 12px;
  font-weight: 700;
}

.editor-section input,
.search-box input {
  width: 100%;
  box-sizing: border-box;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  outline: none;
  background: #0d1727;
  color: var(--text);
}

.editor-section input:focus,
.search-box:focus-within {
  border-color: var(--blue);
}

.editor-section small {
  color: var(--muted);
  font-size: 11px;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.cancel-button {
  padding: 10px 16px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}

button:disabled {
  opacity: .55;
  cursor: not-allowed;
}

.message {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 15px;
  margin-bottom: 14px;
  border: 1px solid var(--border);
  border-radius: 9px;
  font-size: 13px;
}

.message button {
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 18px;
  cursor: pointer;
}

.success {
  color: #83e3b4;
}

.error {
  color: #ff9caf;
}

.section-heading {
  margin-bottom: 18px;
}

.section-heading h2 {
  margin-bottom: 5px;
}

.search-box {
  display: flex;
  align-items: center;
  max-width: 450px;
  margin-bottom: 20px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: #0d1727;
}

.search-box input {
  border: 0;
  background: transparent;
}

.search-box button {
  padding: 0 13px;
  border: 0;
  background: transparent;
  color: var(--muted);
  font-size: 20px;
  cursor: pointer;
}

.specializations-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.specialization-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 19px;
  border: 1px solid var(--border);
  border-radius: 13px;
  background: linear-gradient(145deg, #142137, #101a2a);
  transition: border-color .2s, transform .2s;
}

.specialization-card:hover {
  transform: translateY(-3px);
  border-color: rgba(50,157,255,.45);
}

.card-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 17px;
}

.card-icon {
  display: grid;
  width: 43px;
  height: 43px;
  flex-shrink: 0;
  place-items: center;
  border-radius: 11px;
  background: rgba(50,157,255,.1);
  font-size: 22px;
}

.card-heading h3 {
  margin: 0;
  font-size: 16px;
}

.skills-list {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  min-height: 30px;
  margin-bottom: 18px;
}

.skill-tag {
  padding: 6px 9px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: rgba(50,157,255,.07);
  color: #b5cce5;
  font-size: 10px;
}

.no-skills {
  color: var(--muted);
  font-size: 11px;
}

.explore-button {
  display: flex;
  justify-content: space-between;
  width: 100%;
  margin-top: auto;
  padding: 11px;
  border: 1px solid rgba(50,157,255,.25);
  border-radius: 8px;
  background: rgba(50,157,255,.09);
  color: var(--blue-light);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

.explore-button:hover {
  background: rgba(50,157,255,.17);
}

.card-actions {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}

.card-actions button {
  flex: 1;
  padding: 8px;
  border: 1px solid var(--border);
  border-radius: 7px;
  background: transparent;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

.edit-button {
  color: var(--blue-light);
}

.delete-button {
  color: #ff8bb8;
}

.status {
  padding: 35px 15px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--muted);
  text-align: center;
}

.status p {
  margin-top: 0;
}

@media (max-width: 850px) {
  .specializations-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 580px) {
  .specializations-page {
    padding: 25px 14px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .specializations-grid {
    grid-template-columns: 1fr;
  }

  .add-button {
    width: 100%;
  }
}
</style>
