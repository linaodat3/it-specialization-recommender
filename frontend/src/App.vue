
<script setup>
import {
  computed,
  ref,
  watch,
  onMounted,
  onBeforeUnmount
} from 'vue'

import {
  useRoute,
  useRouter,
  RouterLink,
  RouterView
} from 'vue-router'

import {
  isAuthenticated,
  logoutUser
} from './http-client'

const route = useRoute()
const router = useRouter()

// ==========================================
// AUTHENTICATION STATE
// ==========================================

const authenticated = ref(isAuthenticated())

function refreshAuthentication() {
  authenticated.value = isAuthenticated()
}

watch(
  () => route.fullPath,
  () => {
    refreshAuthentication()
  },
  { immediate: true }
)

function handleStorageChange() {
  refreshAuthentication()
}

onMounted(() => {
  refreshAuthentication()
  window.addEventListener('storage', handleStorageChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('storage', handleStorageChange)
})

// ==========================================
// NAVIGATION VISIBILITY
// ==========================================

const showNavigation = computed(() => {
  return (
    authenticated.value &&
    !['login', 'register'].includes(route.name)
  )
})

// ==========================================
// NAVIGATION LINKS
// ==========================================

const navigationLinks = [
  {
    name: 'home',
    label: 'Dashboard',
    icon: '⌂'
  },
  {
    name: 'specializations',
    label: 'Specializations',
    icon: '✧'
  },
  {
    name: 'learning',
    label: 'Learning',
    icon: '↗',
    target: 'learning'
  },
  {
    name: 'quiz',
    label: 'Quiz',
    icon: '◈'
  },
  {
    name: 'results',
    label: 'Results',
    icon: '▤'
  }
]

// ==========================================
// LEARNING NAVIGATION
// ==========================================

function learningDestination() {
  const id = route.params.slug

  if (
    id &&
    [
      'specialization-details',
      'specialization-learning'
    ].includes(route.name)
  ) {
    return {
      name: 'specialization-learning',
      params: { slug: id }
    }
  }

  return {
    name: 'specializations'
  }
}

// ==========================================
// ACTIVE LINK
// ==========================================

function isLinkActive(link) {
  if (link.target === 'learning') {
    return route.name === 'specialization-learning'
  }

  return route.name === link.name
}

// ==========================================
// LOGOUT
// ==========================================

async function handleLogout() {
  logoutUser()
  authenticated.value = false

  await router.push({
    name: 'login'
  })
}
</script>

<template>
  <div class="app-container">

    <!-- HEADER -->
    <header
      v-if="showNavigation"
      class="main-header"
    >

      <!-- BRAND + LOGOUT -->
      <div class="brand-group">

        <RouterLink
          to="/"
          class="brand"
        >
          <span class="brand-icon">
            IT
          </span>

          <span class="brand-text">
            <strong>PathFinder</strong>
            <small>IT Specialization Recommender</small>
          </span>
        </RouterLink>

        <button
          class="logout-button"
          type="button"
          @click="handleLogout"
          aria-label="Logout"
          title="Logout"
        >
          <span>↪</span>
        </button>

      </div>

      <!-- NAVIGATION -->
      <nav
        class="main-navigation"
        aria-label="Main navigation"
      >
        <RouterLink
          v-for="link in navigationLinks"
          :key="link.name"
          :to="
            link.target === 'learning'
              ? learningDestination()
              : { name: link.name }
          "
          class="nav-link"
          :class="{
            active: isLinkActive(link)
          }"
        >
          <span class="nav-icon">
            {{ link.icon }}
          </span>

          <span>
            {{ link.label }}
          </span>
        </RouterLink>
      </nav>

    </header>

    <!-- PAGE CONTENT -->
    <main class="page-content">
      <RouterView />
    </main>

    <!-- GLOBAL WATERMARK -->
    <footer class="global-footer">
      <small>© 2026 Lina Odat</small>
    </footer>

  </div>
</template>

<style>
:root {
  --nav-bg: #0d1528;
  --nav-border: rgba(148, 163, 184, 0.13);
  --nav-text: #aab8d0;
  --nav-accent: #ec4899;
  --nav-purple: #8b5cf6;
}

* {
  box-sizing: border-box;
}

html,
body,
#app {
  margin: 0;
  min-width: 320px;
  min-height: 100%;
}

body {
  background: #080e1c;
}

button,
a {
  font: inherit;
}

.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #080e1c;
}

/* ==========================================
   HEADER
========================================== */

.main-header {
  width: 100%;
  min-height: 76px;
  padding: 12px 5%;

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22px;

  background: rgba(13, 21, 40, 0.97);
  border-bottom: 1px solid var(--nav-border);

  position: sticky;
  top: 0;
  z-index: 1000;

  backdrop-filter: blur(18px);
}

/* ==========================================
   BRAND GROUP
========================================== */

.brand-group {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

/* ==========================================
   BRAND
========================================== */

.brand {
  display: flex;
  align-items: center;
  gap: 11px;

  color: white;
  text-decoration: none;
  white-space: nowrap;
  flex-shrink: 0;
}

.brand-icon {
  width: 42px;
  height: 42px;

  display: grid;
  place-items: center;

  border-radius: 13px;

  font-size: 15px;
  font-weight: 900;
  color: white;

  background: linear-gradient(
    135deg,
    #ec4899,
    #8b5cf6
  );

  box-shadow: 0 5px 20px #ec489933;
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.brand-text strong {
  font-size: 15px;
  letter-spacing: 0.2px;
}

.brand-text small {
  color: #8797b2;
  font-size: 10px;
}

/* ==========================================
   NAVIGATION
========================================== */

.main-navigation {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 5px;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;

  padding: 11px 13px;

  border-radius: 9px;

  color: var(--nav-text);
  text-decoration: none;

  font-size: 13px;
  font-weight: 600;

  white-space: nowrap;

  transition: all 0.2s ease;
}

.nav-icon {
  font-size: 16px;
  color: #b9a0ef;
}

.nav-link:hover {
  color: white;
  background: #202d45;
  transform: translateY(-1px);
}

.nav-link.active {
  color: white;
  background: rgba(236, 72, 153, 0.13);
  box-shadow: inset 0 -2px #ec4899;
}

/* ==========================================
   LOGOUT ICON BUTTON
========================================== */

.logout-button {
  width: 36px;
  height: 36px;
  padding: 0;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  border: 1px solid #f472b655;
  border-radius: 9px;

  background: transparent;
  color: #f9a8d4;

  font-size: 22px;
  cursor: pointer;
  flex-shrink: 0;

  transition: all 0.2s ease;
}

.logout-button:hover {
  color: white;
  background: #be185d;
  border-color: #be185d;
  transform: translateY(-2px);
}

.logout-button:focus-visible,
.nav-link:focus-visible,
.brand:focus-visible {
  outline: 2px solid #ec4899;
  outline-offset: 3px;
}

/* ==========================================
   PAGE CONTENT
========================================== */

.page-content {
  width: 100%;
  flex: 1;
}

/* ==========================================
   GLOBAL WATERMARK
========================================== */

.global-footer {
  width: 90%;
  max-width: 1000px;
  min-height: 65px;
  margin: 0 auto;

  display: flex;
  align-items: center;
  justify-content: center;

  border-top: 1px solid var(--nav-border);
}

.global-footer small {
  color: #718096;
  font-size: 11px;
  letter-spacing: 0.4px;
}

/* ==========================================
   TABLET
========================================== */

@media (max-width: 1050px) {
  .main-header {
    flex-wrap: wrap;
    justify-content: center;
    padding: 14px 4%;
    gap: 12px;
  }

  .brand-group {
    width: 100%;
    justify-content: center;
  }

  .main-navigation {
    flex: 1;
    justify-content: center;
  }
}

/* ==========================================
   MOBILE
========================================== */

@media (max-width: 600px) {
  .main-header {
    gap: 10px;
    padding: 12px 3%;
  }

  .brand-group {
    width: 100%;
    justify-content: center;
  }

  .brand-icon {
    width: 38px;
    height: 38px;
  }

  .brand-text strong {
    font-size: 14px;
  }

  .brand-text small {
    font-size: 9px;
  }

  .logout-button {
    width: 36px;
    height: 36px;
    padding: 0;
  }

  .main-navigation {
    width: 100%;
    flex: none;
    gap: 3px;
  }

  .nav-link {
    flex: 1;
    padding: 9px 6px;
    font-size: 11px;
  }

  .nav-icon {
    display: none;
  }

  .global-footer {
    min-height: 60px;
  }
}

/* ==========================================
   EXTRA SMALL MOBILE
========================================== */

@media (max-width: 380px) {
  .brand-group {
    gap: 8px;
  }

  .brand {
    gap: 8px;
  }

  .brand-text small {
    display: none;
  }

  .nav-link {
    padding: 9px 4px;
    font-size: 10px;
  }
}
</style>
