
const BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

const API_URL = `${BASE_URL}/specializations`
const AUTH_URL = `${BASE_URL}/auth`
const TASK_API_URL = `${BASE_URL}/tasks`
const QUIZ_ATTEMPTS_API_URL = `${BASE_URL}/quiz-attempts`

// ==========================================
// SHARED API HELPERS
// ==========================================

function getAuthHeaders(includeContentType = false) {
  const headers = {
    Authorization: `Bearer ${localStorage.getItem('token') || ''}`
  }

  if (includeContentType) {
    headers['Content-Type'] = 'application/json'
  }

  return headers
}

async function handleResponse(response, fallbackMessage) {
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || fallbackMessage)
  }

  return data
}

// ==========================================
// SPECIALIZATIONS API
// ==========================================

export async function getSpecializations() {
  const response = await fetch(API_URL)

  return await handleResponse(
    response,
    'Failed to fetch specializations'
  )
}

export async function getSpecializationById(id) {
  const response = await fetch(`${API_URL}/${id}`)

  return await handleResponse(
    response,
    'Failed to fetch specialization'
  )
}

export async function createSpecialization(specialization) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(specialization)
  })

  return await handleResponse(
    response,
    'Failed to create specialization'
  )
}

export async function updateSpecialization(id, specialization) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(specialization)
  })

  return await handleResponse(
    response,
    'Failed to update specialization'
  )
}

export async function deleteSpecialization(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  })

  return await handleResponse(
    response,
    'Failed to delete specialization'
  )
}

// ==========================================
// AUTHENTICATION API
// ==========================================

export async function registerUser(userData) {
  const response = await fetch(`${AUTH_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(userData)
  })

  return await handleResponse(
    response,
    'Registration failed'
  )
}

export async function loginUser(credentials) {
  const response = await fetch(`${AUTH_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(credentials)
  })

  const data = await handleResponse(
    response,
    'Login failed'
  )

  localStorage.setItem('token', data.token)
  localStorage.setItem('user', JSON.stringify(data.user))

  return data
}

export function isAuthenticated() {
  return Boolean(localStorage.getItem('token'))
}

export function logoutUser() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

// ==========================================
// EXTERNAL API
// ==========================================

export async function getTask() {
  const response = await fetch(
    'https://jsonplaceholder.typicode.com/todos/1'
  )

  if (!response.ok) {
    throw new Error('Failed to fetch sample task')
  }

  return await response.json()
}

// ==========================================
// TASK MANAGEMENT API
// ==========================================

export async function getTasks(specializationId) {
  if (!specializationId) {
    throw new Error('Specialization ID is required')
  }

  const query = new URLSearchParams({
    specializationId
  })

  const response = await fetch(
    `${TASK_API_URL}?${query.toString()}`,
    {
      headers: getAuthHeaders()
    }
  )

  const data = await handleResponse(
    response,
    'Failed to fetch tasks'
  )

  return data.tasks
}

export async function createTask(task, specializationId) {
  if (!specializationId) {
    throw new Error('Specialization ID is required')
  }

  const response = await fetch(TASK_API_URL, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({
      ...task,
      specializationId
    })
  })

  const data = await handleResponse(
    response,
    'Failed to create task'
  )

  return data.task
}

export async function updateTask(id, updates) {
  const response = await fetch(`${TASK_API_URL}/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(updates)
  })

  const data = await handleResponse(
    response,
    'Failed to update task'
  )

  return data.task
}

export async function deleteTask(id) {
  const response = await fetch(`${TASK_API_URL}/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  })

  return await handleResponse(
    response,
    'Failed to delete task'
  )
}

// ==========================================
// QUIZ ATTEMPTS API
// ==========================================

export async function saveQuizAttempt(attemptData) {
  const response = await fetch(QUIZ_ATTEMPTS_API_URL, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(attemptData)
  })

  return await handleResponse(
    response,
    'Failed to save quiz attempt'
  )
}

export async function getQuizAttempts() {
  const response = await fetch(QUIZ_ATTEMPTS_API_URL, {
    headers: getAuthHeaders()
  })

  return await handleResponse(
    response,
    'Failed to fetch quiz attempts'
  )
}
