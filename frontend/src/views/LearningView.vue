
<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getSpecializationById
} from '../http-client.js'

const route = useRoute()

// Main state
const specialization = ref(null)
const tasks = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const deletingTaskId = ref(null)
const updatingTaskId = ref(null)

const errorMessage = ref('')
const successMessage = ref('')

// Form state
const isFormOpen = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const form = ref({
  title: '',
  description: '',
  priority: 'Medium',
  dueDate: ''
})

// Filters
const searchQuery = ref('')
const statusFilter = ref('All')
const priorityFilter = ref('All')

const specializationId = computed(() => route.params.slug)

const statusOptions = [
  'Pending',
  'In Progress',
  'Completed'
]

// Statistics
const totalTasks = computed(() => tasks.value.length)

const completedTasks = computed(() =>
  tasks.value.filter(task => task.status === 'Completed').length
)

const pendingTasks = computed(() =>
  tasks.value.filter(task => task.status === 'Pending').length
)

const inProgressTasks = computed(() =>
  tasks.value.filter(task => task.status === 'In Progress').length
)

const remainingTasks = computed(() =>
  totalTasks.value - completedTasks.value
)

const progressPercentage = computed(() => {
  if (!totalTasks.value) return 0

  return Math.round(
    (completedTasks.value / totalTasks.value) * 100
  )
})

// Filtered tasks
const filteredTasks = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return tasks.value.filter(task => {
    const matchesSearch =
      !query ||
      task.title?.toLowerCase().includes(query) ||
      task.description?.toLowerCase().includes(query)

    const matchesStatus =
      statusFilter.value === 'All' ||
      task.status === statusFilter.value

    const matchesPriority =
      priorityFilter.value === 'All' ||
      task.priority === priorityFilter.value

    return matchesSearch && matchesStatus && matchesPriority
  })
})

// Date helpers
function formatDateForInput(date) {
  if (!date) return ''

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return ''

  const year = parsedDate.getFullYear()
  const month = String(parsedDate.getMonth() + 1).padStart(2, '0')
  const day = String(parsedDate.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function formatDisplayDate(date) {
  if (!date) return 'No deadline'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Invalid date'
  }

  return new Intl.DateTimeFormat('en', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(parsedDate)
}

function isOverdue(task) {
  if (!task.dueDate || task.status === 'Completed') {
    return false
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const dueDate = new Date(task.dueDate)
  dueDate.setHours(0, 0, 0, 0)

  return dueDate < today
}

// Load specialization and tasks
async function loadTasks() {
  if (!specializationId.value) {
    isLoading.value = false
    errorMessage.value = 'Specialization ID is missing.'
    return
  }

  isLoading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const [specializationResponse, taskResponse] =
      await Promise.all([
        getSpecializationById(specializationId.value),
        getTasks(specializationId.value)
      ])

    specialization.value =
      specializationResponse?.specialization ||
      specializationResponse?.data?.specialization ||
      specializationResponse?.data ||
      specializationResponse

    tasks.value = Array.isArray(taskResponse)
      ? taskResponse
      : []
  } catch (error) {
    console.error('Learning plan loading error:', error)

    tasks.value = []
    errorMessage.value =
      error.message || 'Unable to load your learning plan.'
  } finally {
    isLoading.value = false
  }
}

// Form helpers
function resetForm() {
  form.value = {
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: ''
  }

  isEditing.value = false
  editingId.value = null
  isFormOpen.value = false
}

function openNewTaskForm() {
  resetForm()
  isFormOpen.value = true

  errorMessage.value = ''
  successMessage.value = ''
}

function validateForm() {
  if (!form.value.title.trim()) {
    errorMessage.value = 'Please enter a task title.'
    return false
  }

  if (form.value.title.trim().length > 100) {
    errorMessage.value = 'Task title cannot exceed 100 characters.'
    return false
  }

  if (form.value.description.length > 500) {
    errorMessage.value = 'Description cannot exceed 500 characters.'
    return false
  }

  return true
}

// Create or update
async function saveTask() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!validateForm()) return

  isSaving.value = true

  const taskData = {
    title: form.value.title.trim(),
    description: form.value.description.trim(),
    priority: form.value.priority,
    dueDate: form.value.dueDate || null
  }

  try {
    if (isEditing.value) {
      const updatedTask = await updateTask(
        editingId.value,
        taskData
      )

      tasks.value = tasks.value.map(task =>
        task._id === editingId.value ? updatedTask : task
      )

      successMessage.value = 'Task updated successfully.'
    } else {
      const newTask = await createTask(
        {
          ...taskData,
          status: 'Pending'
        },
        specializationId.value
      )

      tasks.value.unshift(newTask)
      successMessage.value = 'Task created successfully.'
    }

    resetForm()
  } catch (error) {
    errorMessage.value =
      error.message || 'Unable to save the task.'
  } finally {
    isSaving.value = false
  }
}

// Edit
function editTask(task) {
  errorMessage.value = ''
  successMessage.value = ''

  isEditing.value = true
  editingId.value = task._id
  isFormOpen.value = true

  form.value = {
    title: task.title || '',
    description: task.description || '',
    priority: task.priority || 'Medium',
    dueDate: formatDateForInput(task.dueDate)
  }

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

// Change status
async function changeStatus(task, newStatus) {
  if (task.status === newStatus) return

  errorMessage.value = ''
  successMessage.value = ''
  updatingTaskId.value = task._id

  try {
    const updatedTask = await updateTask(task._id, {
      status: newStatus
    })

    tasks.value = tasks.value.map(item =>
      item._id === task._id ? updatedTask : item
    )

    successMessage.value = 'Task status updated.'
  } catch (error) {
    errorMessage.value =
      error.message || 'Unable to update task status.'
  } finally {
    updatingTaskId.value = null
  }
}

// Delete
async function removeTask(task) {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${task.title}"?`
  )

  if (!confirmed) return

  errorMessage.value = ''
  successMessage.value = ''
  deletingTaskId.value = task._id

  try {
    await deleteTask(task._id)

    tasks.value = tasks.value.filter(
      item => item._id !== task._id
    )

    if (editingId.value === task._id) {
      resetForm()
    }

    successMessage.value = 'Task deleted successfully.'
  } catch (error) {
    errorMessage.value =
      error.message || 'Unable to delete task.'
  } finally {
    deletingTaskId.value = null
  }
}

// Filters
function clearFilters() {
  searchQuery.value = ''
  statusFilter.value = 'All'
  priorityFilter.value = 'All'
}

onMounted(loadTasks)

watch(specializationId, () => {
  resetForm()
  clearFilters()
  loadTasks()
})
</script>

<template>
  <main class="learning-page">
    <div class="page-container">

      <!-- Header -->
      <header class="page-header">
        <RouterLink
          :to="{ name: 'specializations' }"
          class="back-link"
        >
          ← Specializations
        </RouterLink>

        <div class="header-content">
          <div>
            <h1>Learning Plan</h1>
            <p>
              {{ specialization?.name || 'Your learning workspace' }}
            </p>
          </div>

          <span class="header-symbol">✦</span>
        </div>
      </header>

      <!-- Notifications -->
      <div
        v-if="errorMessage"
        class="alert alert-error"
        role="alert"
      >
        <span>{{ errorMessage }}</span>

        <button
          type="button"
          aria-label="Dismiss error"
          @click="errorMessage = ''"
        >
          ×
        </button>
      </div>

      <div
        v-if="successMessage"
        class="alert alert-success"
        role="status"
      >
        <span>{{ successMessage }}</span>

        <button
          type="button"
          aria-label="Dismiss message"
          @click="successMessage = ''"
        >
          ×
        </button>
      </div>

      <!-- Summary -->
      <section class="summary-card">
        <div class="summary-stats">
          <div class="summary-stat">
            <span class="stat-label">Total tasks</span>
            <strong>{{ totalTasks }}</strong>
          </div>

          <div class="summary-stat">
            <span class="stat-label">Completed</span>
            <strong class="completed-number">
              {{ completedTasks }}
            </strong>
          </div>

          <div class="summary-stat">
            <span class="stat-label">Remaining</span>
            <strong>{{ remainingTasks }}</strong>
          </div>
        </div>

        <div class="summary-progress">
          <div class="progress-info">
            <span>Overall progress</span>
            <strong>{{ progressPercentage }}%</strong>
          </div>

          <div
            class="progress-track"
            role="progressbar"
            :aria-valuenow="progressPercentage"
            aria-valuemin="0"
            aria-valuemax="100"
            :aria-label="`Learning progress: ${progressPercentage}%`"
          >
            <div
              class="progress-fill"
              :style="{ width: `${progressPercentage}%` }"
            ></div>
          </div>

          <p>
            {{ completedTasks }} of {{ totalTasks }} tasks completed
          </p>
        </div>
      </section>

      <!-- Task Toolbar -->
      <section class="tasks-section">
        <div class="tasks-heading">
          <div>
            <h2>My Tasks</h2>
            <p>Keep track of your learning goals.</p>
          </div>

          <button
            type="button"
            class="add-button"
            @click="isFormOpen ? resetForm() : openNewTaskForm()"
          >
            {{ isFormOpen ? '× Close' : '+ Add Task' }}
          </button>
        </div>

        <!-- Add / Edit Form -->
        <section
          v-if="isFormOpen"
          class="form-card"
        >
          <div class="form-heading">
            <h3>{{ isEditing ? 'Edit Task' : 'New Task' }}</h3>
            <p>
              {{ isEditing
                ? 'Update the details of your task.'
                : 'Add a new goal to your learning plan.' }}
            </p>
          </div>

          <form @submit.prevent="saveTask">
            <div class="form-group">
              <label for="task-title">Task title *</label>

              <input
                id="task-title"
                v-model="form.title"
                type="text"
                maxlength="100"
                placeholder="Example: Learn JavaScript"
                required
                :disabled="isSaving"
              />

              <small>{{ form.title.length }}/100</small>
            </div>

            <div class="form-group">
              <label for="task-description">Description</label>

              <textarea
                id="task-description"
                v-model="form.description"
                rows="3"
                maxlength="500"
                placeholder="What do you want to accomplish?"
                :disabled="isSaving"
              ></textarea>

              <small>{{ form.description.length }}/500</small>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="task-priority">Priority</label>

                <select
                  id="task-priority"
                  v-model="form.priority"
                  :disabled="isSaving"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div class="form-group">
                <label for="task-date">Due date</label>

                <input
                  id="task-date"
                  v-model="form.dueDate"
                  type="date"
                  :disabled="isSaving"
                />
              </div>
            </div>

            <div class="form-actions">
              <button
                type="submit"
                class="save-button"
                :disabled="isSaving"
              >
                {{
                  isSaving
                    ? 'Saving...'
                    : isEditing
                      ? 'Save Changes'
                      : 'Create Task'
                }}
              </button>

              <button
                type="button"
                class="cancel-button"
                :disabled="isSaving"
                @click="resetForm"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>

        <!-- Filters -->
        <div class="filters">
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Search tasks..."
            aria-label="Search tasks"
          />

          <select
            v-model="statusFilter"
            aria-label="Filter by status"
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            v-model="priorityFilter"
            aria-label="Filter by priority"
          >
            <option value="All">All priorities</option>
            <option value="Low">Low priority</option>
            <option value="Medium">Medium priority</option>
            <option value="High">High priority</option>
          </select>

          <button
            type="button"
            class="clear-button"
            @click="clearFilters"
          >
            Clear
          </button>
        </div>

        <!-- Loading -->
        <div v-if="isLoading" class="state-card">
          <div class="loader"></div>
          <p>Loading your tasks...</p>
        </div>

        <!-- Loading error -->
        <div
          v-else-if="errorMessage && tasks.length === 0"
          class="state-card"
        >
          <h3>We couldn't load your learning plan</h3>
          <p>Check your connection and try again.</p>

          <button
            type="button"
            class="save-button"
            @click="loadTasks"
          >
            Try Again
          </button>
        </div>

        <!-- Empty -->
        <div
          v-else-if="tasks.length === 0"
          class="state-card"
        >
          <div class="empty-symbol">✦</div>
          <h3>No tasks yet</h3>
          <p>
            Add your first learning goal to get started.
          </p>

          <button
            type="button"
            class="save-button"
            @click="openNewTaskForm"
          >
            + Create Your First Task
          </button>
        </div>

        <!-- No search results -->
        <div
          v-else-if="filteredTasks.length === 0"
          class="state-card"
        >
          <h3>No matching tasks</h3>
          <p>Try changing your search or filters.</p>

          <button
            type="button"
            class="cancel-button"
            @click="clearFilters"
          >
            Clear Filters
          </button>
        </div>

        <!-- Task List -->
        <div v-else class="task-list">
          <article
            v-for="task in filteredTasks"
            :key="task._id"
            class="task-card"
            :class="{ 'is-completed': task.status === 'Completed' }"
          >
            <div class="task-content">
              <div class="task-title-row">
                <h3>{{ task.title }}</h3>

                <span
                  class="priority-badge"
                  :class="`priority-${(task.priority || 'Medium').toLowerCase()}`"
                >
                  {{ task.priority }}
                </span>
              </div>

              <p
                v-if="task.description"
                class="task-description"
              >
                {{ task.description }}
              </p>

              <div class="task-meta">
                <span
                  class="status-badge"
                  :class="`status-${(task.status || 'Pending').toLowerCase().replace(' ', '-')}`"
                >
                  {{ task.status }}
                </span>

                <span
                  class="due-date"
                  :class="{ overdue: isOverdue(task) }"
                >
                  {{ formatDisplayDate(task.dueDate) }}
                  <span v-if="isOverdue(task)">· Overdue</span>
                </span>
              </div>
            </div>

            <div class="task-actions">
              <select
                class="task-status-select"
                :value="task.status"
                :disabled="updatingTaskId === task._id"
                :aria-label="`Change status for ${task.title}`"
                @change="changeStatus(task, $event.target.value)"
              >
                <option
                  v-for="status in statusOptions"
                  :key="status"
                  :value="status"
                >
                  {{ status }}
                </option>
              </select>

              <button
                type="button"
                class="edit-button"
                :disabled="deletingTaskId === task._id"
                @click="editTask(task)"
              >
                Edit
              </button>

              <button
                type="button"
                class="delete-button"
                :disabled="deletingTaskId === task._id"
                @click="removeTask(task)"
              >
                {{ deletingTaskId === task._id ? 'Deleting...' : 'Delete' }}
              </button>
            </div>
          </article>
        </div>
      </section>

    </div>
  </main>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.learning-page {
  min-height: 100vh;
  padding: 38px 20px 60px;
  background: #090D16;
  color: #EAF2FF;
  font-family: Inter, Arial, sans-serif;
}

.page-container {
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
}

/* Header */

.page-header {
  margin-bottom: 25px;
}

.back-link {
  display: inline-block;
  margin-bottom: 22px;
  color: #8FBCE8;
  font-size: 13px;
  text-decoration: none;
}

.back-link:hover {
  color: #FF78B9;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.header-content h1 {
  margin: 0 0 7px;
  font-size: clamp(28px, 5vw, 38px);
  letter-spacing: -1px;
}

.header-content p {
  margin: 0;
  color: #91A6C4;
  font-size: 14px;
}

.header-symbol {
  display: grid;
  place-items: center;
  width: 50px;
  height: 50px;
  border: 1px solid #29415F;
  border-radius: 14px;
  color: #FF78B9;
  background: #101827;
  font-size: 23px;
}

/* Alerts */

.alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 12px 15px;
  margin-bottom: 14px;
  border: 1px solid;
  border-radius: 9px;
  font-size: 13px;
}

.alert button {
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 20px;
  cursor: pointer;
}

.alert-error {
  border-color: rgba(255, 90, 110, 0.35);
  background: rgba(255, 70, 90, 0.08);
  color: #FF8998;
}

.alert-success {
  border-color: rgba(60, 200, 145, 0.3);
  background: rgba(60, 200, 145, 0.08);
  color: #75E0B3;
}

/* Summary */

.summary-card {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 28px;
  padding: 23px;
  margin-bottom: 35px;
  background: #101827;
  border: 1px solid #20334D;
  border-radius: 14px;
}

.summary-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.summary-stat {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}

.stat-label {
  color: #91A6C4;
  font-size: 12px;
}

.summary-stat strong {
  color: #FFFFFF;
  font-size: 25px;
}

.summary-stat .completed-number {
  color: #66D9A6;
}

.summary-progress {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-left: 25px;
  border-left: 1px solid #26364D;
}

.progress-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  color: #A8B9D6;
  font-size: 12px;
}

.progress-info strong {
  color: #FF78B9;
  font-size: 20px;
}

.progress-track {
  height: 8px;
  overflow: hidden;
  border-radius: 20px;
  background: #26364B;
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #008ED6, #FF2D95);
  transition: width 0.3s ease;
}

.summary-progress p {
  margin: 9px 0 0;
  color: #8295B5;
  font-size: 11px;
}

/* Tasks section */

.tasks-section {
  width: 100%;
}

.tasks-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 20px;
}

.tasks-heading h2 {
  margin: 0 0 6px;
  font-size: 21px;
}

.tasks-heading p {
  margin: 0;
  color: #91A6C4;
  font-size: 13px;
}

.add-button,
.save-button {
  min-height: 40px;
  padding: 10px 17px;
  border: 1px solid #008ED6;
  border-radius: 9px;
  background: #008ED6;
  color: #FFFFFF;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s ease;
}

.add-button:hover,
.save-button:hover:not(:disabled) {
  background: #0075B5;
  border-color: #0075B5;
}

.add-button {
  white-space: nowrap;
}

/* Form */

.form-card {
  padding: 22px;
  margin-bottom: 20px;
  background: #101827;
  border: 1px solid #29415F;
  border-radius: 13px;
}

.form-heading {
  margin-bottom: 20px;
}

.form-heading h3 {
  margin: 0 0 6px;
  font-size: 17px;
}

.form-heading p {
  margin: 0;
  color: #91A6C4;
  font-size: 12px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.form-group label {
  color: #DCE8FA;
  font-size: 12px;
  font-weight: 700;
}

.form-group input,
.form-group textarea,
.form-group select,
.filters input,
.filters select,
.task-status-select {
  width: 100%;
  min-width: 0;
  padding: 11px 12px;
  border: 1px solid #2A405D;
  border-radius: 8px;
  outline: none;
  background: #0B1320;
  color: #EAF2FF;
  font: inherit;
  font-size: 12px;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus,
.filters input:focus,
.filters select:focus,
.task-status-select:focus {
  border-color: #008ED6;
  box-shadow: 0 0 0 2px rgba(0, 142, 214, 0.12);
}

.form-group textarea {
  resize: vertical;
  min-height: 75px;
}

.form-group small {
  color: #7186A5;
  font-size: 10px;
  text-align: right;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.cancel-button {
  min-height: 40px;
  padding: 10px 17px;
  border: 1px solid #344B68;
  border-radius: 9px;
  background: transparent;
  color: #C4D4EA;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.cancel-button:hover {
  border-color: #008ED6;
  color: #FFFFFF;
}

/* Filters */

.filters {
  display: grid;
  grid-template-columns: minmax(150px, 1fr) 160px 160px auto;
  gap: 9px;
  margin-bottom: 17px;
}

.clear-button {
  padding: 9px 13px;
  border: 1px solid #344B68;
  border-radius: 8px;
  background: transparent;
  color: #A8B9D6;
  font: inherit;
  font-size: 11px;
  cursor: pointer;
}

.clear-button:hover {
  border-color: #FF2D95;
  color: #FF78B9;
}

/* Task cards */

.task-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.task-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 17px 19px;
  background: #101827;
  border: 1px solid #20334D;
  border-radius: 11px;
  transition: border-color 0.2s;
}

.task-card:hover {
  border-color: #36577C;
}

.task-card.is-completed {
  border-left: 3px solid #46C997;
}

.task-content {
  flex: 1;
  min-width: 0;
}

.task-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.task-title-row h3 {
  margin: 0;
  color: #EAF2FF;
  font-size: 14px;
  overflow-wrap: anywhere;
}

.is-completed .task-title-row h3 {
  color: #91A6C4;
  text-decoration: line-through;
}

.task-description {
  margin: 8px 0;
  color: #91A6C4;
  font-size: 12px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.priority-badge,
.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
}

.priority-low {
  color: #70DDB0;
  background: rgba(60, 200, 145, 0.12);
}

.priority-medium {
  color: #FFCA7D;
  background: rgba(255, 190, 90, 0.12);
}

.priority-high {
  color: #FF8B9A;
  background: rgba(255, 70, 100, 0.12);
}

.status-pending {
  color: #B3C4DD;
  background: rgba(150, 170, 200, 0.13);
}

.status-in-progress {
  color: #78BFFF;
  background: rgba(0, 142, 214, 0.14);
}

.status-completed {
  color: #70DDB0;
  background: rgba(60, 200, 145, 0.13);
}

.task-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.due-date {
  color: #91A6C4;
  font-size: 10px;
}

.due-date.overdue {
  color: #FF8998;
}

.task-actions {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 7px;
}

.task-status-select {
  width: auto;
  max-width: 135px;
  padding: 8px;
}

.edit-button,
.delete-button {
  padding: 8px 11px;
  border: 1px solid #344B68;
  border-radius: 7px;
  background: transparent;
  color: #A8C7E8;
  font: inherit;
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
}

.edit-button:hover {
  border-color: #008ED6;
  color: #78BFFF;
}

.delete-button {
  border-color: rgba(255, 70, 100, 0.3);
  color: #FF8998;
}

.delete-button:hover {
  background: rgba(255, 70, 100, 0.1);
}

button:disabled,
input:disabled,
select:disabled,
textarea:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Empty and loading states */

.state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 42px 20px;
  background: #101827;
  border: 1px solid #20334D;
  border-radius: 12px;
  text-align: center;
}

.state-card h3 {
  margin: 13px 0 6px;
  font-size: 16px;
}

.state-card p {
  margin: 0 0 16px;
  color: #91A6C4;
  font-size: 12px;
  line-height: 1.6;
}

.empty-symbol {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: rgba(0, 142, 214, 0.12);
  color: #78BFFF;
  font-size: 24px;
}

.loader {
  width: 28px;
  height: 28px;
  border: 3px solid #26364B;
  border-top-color: #008ED6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Responsive */

@media (max-width: 760px) {
  .summary-card {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .summary-progress {
    padding: 17px 0 0;
    border-top: 1px solid #26364D;
    border-left: 0;
  }

  .filters {
    grid-template-columns: 1fr 1fr;
  }

  .filters input {
    grid-column: 1 / -1;
  }

  .task-card {
    align-items: flex-start;
    flex-direction: column;
  }

  .task-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .task-status-select {
    flex: 1;
    max-width: none;
  }

  .task-actions button {
    flex: 1;
  }
}

@media (max-width: 480px) {
  .learning-page {
    padding: 25px 13px 40px;
  }

  .header-content h1 {
    font-size: 29px;
  }

  .summary-card {
    padding: 17px;
  }

  .summary-stats {
    gap: 8px;
  }

  .summary-stat strong {
    font-size: 22px;
  }

  .stat-label {
    font-size: 10px;
  }

  .tasks-heading h2 {
    font-size: 19px;
  }

  .tasks-heading p {
    font-size: 11px;
  }

  .add-button {
    padding: 9px 11px;
    font-size: 11px;
  }

  .form-card {
    padding: 17px;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .filters {
    grid-template-columns: 1fr 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
