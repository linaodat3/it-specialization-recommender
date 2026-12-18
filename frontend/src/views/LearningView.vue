
<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getSpecializationById
} from '../http-client.js'

const route = useRoute()

// ==========================================
// STATE
// ==========================================

const specialization = ref(null)
const tasks = ref([])

const loading = ref(true)
const saving = ref(false)

const error = ref('')
const success = ref('')

const editingId = ref(null)

const form = ref({
  title: '',
  description: '',
  priority: 'Medium',
  dueDate: ''
})

const specializationId = computed(() => route.params.slug)

// ==========================================
// STATISTICS
// ==========================================

const completedTasks = computed(() =>
  tasks.value.filter(task => task.status === 'Completed').length
)

const pendingTasks = computed(() =>
  tasks.value.filter(task => task.status === 'Pending').length
)

const progressPercentage = computed(() => {
  if (tasks.value.length === 0) return 0

  return Math.round(
    (completedTasks.value / tasks.value.length) * 100
  )
})

// ==========================================
// LOAD SPECIALIZATION
// ==========================================

async function loadSpecialization() {
  specialization.value = await getSpecializationById(
    specializationId.value
  )
}

// ==========================================
// LOAD TASKS
// ==========================================

async function loadTasks() {
  loading.value = true
  error.value = ''

  try {
    if (!specializationId.value) {
      throw new Error('Specialization ID is missing.')
    }

    await loadSpecialization()

    tasks.value = await getTasks(specializationId.value)
  } catch (err) {
    error.value = err.message || 'Failed to load learning plan.'
    tasks.value = []
  } finally {
    loading.value = false
  }
}

// ==========================================
// RESET FORM
// ==========================================

function resetForm() {
  form.value = {
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: ''
  }

  editingId.value = null
}

// ==========================================
// CREATE / UPDATE TASK
// ==========================================

async function saveTask() {
  if (!form.value.title.trim()) {
    error.value = 'Please enter a task title.'
    return
  }

  saving.value = true
  error.value = ''
  success.value = ''

  const taskData = {
    title: form.value.title.trim(),
    description: form.value.description,
    priority: form.value.priority,
    dueDate: form.value.dueDate || null
  }

  try {
    if (editingId.value) {
      await updateTask(editingId.value, taskData)
      success.value = 'Task updated successfully!'
    } else {
      await createTask(
        {
          ...taskData,
          status: 'Pending'
        },
        specializationId.value
      )

      success.value = 'Task created successfully!'
    }

    resetForm()
    await loadTasks()
  } catch (err) {
    error.value = err.message || 'Failed to save task.'
  } finally {
    saving.value = false
  }
}

// ==========================================
// EDIT TASK
// ==========================================

function editTask(task) {
  editingId.value = task._id

  form.value = {
    title: task.title,
    description: task.description || '',
    priority: task.priority,
    dueDate: task.dueDate
      ? new Date(task.dueDate).toISOString().slice(0, 10)
      : ''
  }

  error.value = ''
  success.value = ''
}

// ==========================================
// CHANGE TASK STATUS
// ==========================================

async function changeStatus(task, event) {
  const newStatus = event.target.value

  error.value = ''
  success.value = ''

  try {
    await updateTask(task._id, {
      status: newStatus
    })

    success.value = 'Task status updated successfully!'

    await loadTasks()
  } catch (err) {
    error.value = err.message || 'Failed to update task status.'
    await loadTasks()
  }
}

// ==========================================
// DELETE TASK
// ==========================================

async function removeTask(id) {
  const confirmed = window.confirm(
    'Are you sure you want to delete this task?'
  )

  if (!confirmed) return

  error.value = ''
  success.value = ''

  try {
    await deleteTask(id)

    success.value = 'Task deleted successfully!'

    if (editingId.value === id) {
      resetForm()
    }

    await loadTasks()
  } catch (err) {
    error.value = err.message || 'Failed to delete task.'
  }
}

// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(date) {
  if (!date) return 'No due date'

  return new Date(date).toLocaleDateString()
}

// ==========================================
// LIFECYCLE
// ==========================================

onMounted(loadTasks)

// Reload the learning plan if the specialization changes.
watch(
  specializationId,
  async () => {
    resetForm()
    success.value = ''
    await loadTasks()
  }
)
</script>

<template>
  <section class="learning-page">

    <!-- HEADER -->
    <header class="page-header">
      <p class="eyebrow">YOUR PERSONAL WORKSPACE</p>

      <h1>Learning Plan</h1>

      <p>
        Organize your learning journey and track your progress.
      </p>

      <div v-if="specialization" class="specialization-label">
        <span>Selected Specialization</span>
        <strong>{{ specialization.name }}</strong>
      </div>
    </header>

    <!-- MAIN TASK AREA -->
    <div class="task-list">

      <!-- SECTION HEADING -->
      <div class="section-heading">
        <div>
          <h2>My Learning Tasks</h2>
          <p>
            Manage your learning goals in
            {{ specialization?.name || 'your specialization' }}.
          </p>
        </div>

        <span class="task-count">
          {{ tasks.length }} Tasks
        </span>
      </div>

      <!-- PROGRESS -->
      <section class="progress-card">
        <div class="progress-heading">
          <div>
            <h3>Learning Progress</h3>
            <p>{{ completedTasks }} of {{ tasks.length }} tasks completed</p>
          </div>

          <strong>{{ progressPercentage }}%</strong>
        </div>

        <div class="progress-track">
          <div
            class="progress-fill"
            :style="{ width: `${progressPercentage}%` }"
          ></div>
        </div>

        <div class="progress-stats">
          <span>Completed: {{ completedTasks }}</span>
          <span>Pending: {{ pendingTasks }}</span>
        </div>
      </section>

      <!-- TASK FORM -->
      <form class="task-form" @submit.prevent="saveTask">

        <h3>
          {{ editingId ? 'Edit Task' : 'Create New Task' }}
        </h3>

        <label for="task-title">Task Title</label>

        <input
          id="task-title"
          v-model="form.title"
          type="text"
          maxlength="100"
          placeholder="What do you want to accomplish?"
          required
        />

        <label for="task-description">Description</label>

        <textarea
          id="task-description"
          v-model="form.description"
          maxlength="500"
          placeholder="Add some details..."
          rows="3"
        ></textarea>

        <div class="form-row">

          <div>
            <label for="task-priority">Priority</label>

            <select
              id="task-priority"
              v-model="form.priority"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div>
            <label for="task-date">Due Date</label>

            <input
              id="task-date"
              v-model="form.dueDate"
              type="date"
            />
          </div>

        </div>

        <div class="form-actions">

          <button
            class="primary-button"
            type="submit"
            :disabled="saving || loading"
          >
            {{
              saving
                ? 'Saving...'
                : editingId
                  ? 'Save Changes'
                  : 'Add Task'
            }}
          </button>

          <button
            v-if="editingId"
            class="secondary-button"
            type="button"
            @click="resetForm"
          >
            Cancel
          </button>

        </div>
      </form>

      <!-- MESSAGES -->
      <p v-if="error" class="message error-message">
        {{ error }}
      </p>

      <p v-if="success" class="message success-message">
        {{ success }}
      </p>

      <!-- LOADING -->
      <div v-if="loading" class="empty-state">
        Loading your learning plan...
      </div>

      <!-- EMPTY -->
      <div
        v-else-if="tasks.length === 0"
        class="empty-state"
      >
        <h3>No tasks yet!</h3>
        <p>
          Create your first task and start learning
          {{ specialization?.name }}.
        </p>
      </div>

      <!-- TASKS -->
      <div v-else class="tasks-container">

        <article
          v-for="task in tasks"
          :key="task._id"
          class="task-card"
        >

          <div class="task-details">

            <div class="task-title-row">
              <h3 :class="{ completed: task.status === 'Completed' }">
                {{ task.title }}
              </h3>

              <span
                class="priority"
                :class="task.priority.toLowerCase()"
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

            <p class="due-date">
              Due: {{ formatDate(task.dueDate) }}
            </p>

            <div class="status-control">
              <label :for="`status-${task._id}`">
                Status:
              </label>

              <select
                :id="`status-${task._id}`"
                :value="task.status"
                @change="changeStatus(task, $event)"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

          </div>

          <div class="task-actions">

            <button
              class="edit-button"
              type="button"
              @click="editTask(task)"
            >
              Edit
            </button>

            <button
              class="delete-button"
              type="button"
              @click="removeTask(task._id)"
            >
              Delete
            </button>

          </div>

        </article>

      </div>
    </div>
  </section>
</template>

<style scoped>
.learning-page {
  max-width: 850px;
  margin: 40px auto;
  padding: 24px;
  color: #f5f5f5;
}

.page-header {
  margin-bottom: 30px;
}

.eyebrow {
  color: #329dff;
  font-size: 12px;
  letter-spacing: 2px;
  font-weight: bold;
}

.page-header h1 {
  color: #ff2d75;
  font-size: 32px;
  margin: 10px 0;
}

.page-header > p {
  color: #b8bdca;
}

.specialization-label {
  display: inline-flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 18px;
  padding: 13px 18px;
  background: #1b1e27;
  border: 1px solid #329dff;
  border-radius: 10px;
}

.specialization-label span {
  color: #9da8bb;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.specialization-label strong {
  color: #ff2d75;
}

.task-list {
  padding: 24px;
  background: #111318;
  border: 1px solid #329dff;
  border-radius: 16px;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.section-heading h2 {
  color: #ff2d75;
  margin: 0 0 8px;
}

.section-heading p {
  color: #aeb5c2;
  margin: 0;
}

.task-count {
  background: #1b1e27;
  color: #329dff;
  padding: 8px 14px;
  border-radius: 20px;
  white-space: nowrap;
}

/* Progress */

.progress-card {
  padding: 20px;
  margin-bottom: 24px;
  background: #1b1e27;
  border: 1px solid #343b49;
  border-radius: 12px;
}

.progress-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.progress-heading h3 {
  margin: 0 0 7px;
  color: #329dff;
}

.progress-heading p,
.progress-stats {
  color: #aeb5c2;
  font-size: 13px;
}

.progress-heading strong {
  color: #ff2d75;
  font-size: 24px;
}

.progress-track {
  height: 9px;
  margin: 18px 0 12px;
  overflow: hidden;
  background: #343b49;
  border-radius: 20px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #329dff, #ff2d75);
  border-radius: 20px;
  transition: width 0.3s ease;
}

.progress-stats {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

/* Form */

.task-form {
  padding: 20px;
  background: #1b1e27;
  border-radius: 12px;
  margin-bottom: 24px;
}

.task-form h3 {
  color: #329dff;
  margin-top: 0;
}

.task-form label {
  display: block;
  margin: 14px 0 7px;
  color: #dce2ed;
  font-size: 14px;
}

.task-form input,
.task-form textarea,
.task-form select,
.status-control select {
  width: 100%;
  padding: 11px;
  background: #111318;
  color: white;
  border: 1px solid #414858;
  border-radius: 8px;
  font: inherit;
  box-sizing: border-box;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

button {
  padding: 10px 15px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.primary-button {
  background: #329dff;
  color: white;
}

.secondary-button {
  background: #414858;
  color: white;
}

/* Messages */

.message {
  padding: 12px;
  border-radius: 8px;
}

.error-message {
  color: #ff9cae;
  background: #491c2b;
}

.success-message {
  color: #9df2c1;
  background: #173c30;
}

/* Empty state */

.empty-state {
  text-align: center;
  padding: 30px;
  color: #b8bdca;
}

.empty-state h3 {
  color: #ff2d75;
}

/* Task cards */

.tasks-container {
  display: grid;
  gap: 14px;
}

.task-card {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 18px;
  padding: 18px;
  background: #1b1e27;
  border: 1px solid #343b49;
  border-radius: 12px;
}

.task-details {
  flex: 1;
  min-width: 0;
}

.task-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.task-title-row h3 {
  margin: 0;
  color: white;
}

.completed {
  text-decoration: line-through;
  opacity: 0.5;
}

.priority {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
}

.priority.low {
  background: #243e54;
  color: #8ecbff;
}

.priority.medium {
  background: #51401d;
  color: #ffd77c;
}

.priority.high {
  background: #542333;
  color: #ff9ab6;
}

.task-description,
.due-date {
  color: #b8bdca;
  font-size: 14px;
}

.status-control {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 260px;
}

.status-control label {
  color: #329dff;
  white-space: nowrap;
}

.task-actions {
  display: flex;
  gap: 8px;
}

.edit-button {
  background: #329dff;
  color: white;
}

.delete-button {
  background: #b83254;
  color: white;
}

@media (max-width: 600px) {
  .learning-page {
    padding: 12px;
  }

  .task-list {
    padding: 16px;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .task-card {
    flex-direction: column;
  }

  .task-actions {
    width: 100%;
  }
}
</style>
