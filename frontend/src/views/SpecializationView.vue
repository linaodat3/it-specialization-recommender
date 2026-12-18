
<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, RouterLink, RouterView } from 'vue-router'
import { getSpecializationById } from '../http-client.js'

const route = useRoute()

const specialization = ref(null)
const loading = ref(true)
const error = ref('')

const skills = ref([])

async function loadSpecialization() {
  loading.value = true
  error.value = ''
  specialization.value = null
  skills.value = []

  try {
    const id = route.params.slug

    if (!id) {
      throw new Error('Specialization ID is missing.')
    }

    const response = await getSpecializationById(id)

    specialization.value = response?.data || response

    if (!specialization.value) {
      throw new Error('Specialization not found.')
    }

    const availableSkills = specialization.value.skills

    skills.value = Array.isArray(availableSkills)
      ? availableSkills
      : typeof availableSkills === 'string'
        ? availableSkills.split(',').map(skill => skill.trim()).filter(Boolean)
        : []

  } catch (err) {
    console.error('Error loading specialization:', err)

    error.value =
      err.response?.data?.message ||
      err.message ||
      'Unable to load specialization. Please try again.'
  } finally {
    loading.value = false
  }
}

onMounted(loadSpecialization)

watch(
  () => route.params.slug,
  () => loadSpecialization()
)
</script>

<template>
  <main class="specialization-page">

    <div class="ambient ambient-one"></div>
    <div class="ambient ambient-two"></div>

    <div class="page-container">

      <header class="page-header">
        <RouterLink to="/specializations" class="back-link">
          <span>←</span>
          <span>All Specializations</span>
        </RouterLink>

        <span class="header-label">EXPLORE YOUR FUTURE</span>
      </header>

      <section v-if="loading" class="state-card">
        <div class="loader"></div>
        <h2>Loading specialization</h2>
        <p>Preparing your specialization details...</p>
      </section>

      <section v-else-if="error" class="state-card error-card">
        <div class="state-icon">!</div>
        <h2>Something went wrong</h2>
        <p>{{ error }}</p>

        <button class="primary-button" @click="loadSpecialization">
          Try Again
        </button>
      </section>

      <template v-else-if="specialization">

        <section class="hero-card">

          <div class="hero-content">
            <div class="eyebrow">
              <span class="status-dot"></span>
              IT CAREER PATH
            </div>

            <h1>{{ specialization.name }}</h1>

            <p class="hero-description">
              {{ specialization.description ||
                'Discover the skills, knowledge, and learning opportunities that can help you grow in this technology field.' }}
            </p>

            <div class="hero-actions">
              <RouterLink
                :to="{
                  name: 'specialization-learning',
                  params: { slug: route.params.slug }
                }"
                class="primary-button"
              >
                Start Learning
                <span>→</span>
              </RouterLink>

              <RouterLink
                to="/specializations"
                class="secondary-button"
              >
                Explore Other Fields
              </RouterLink>
            </div>
          </div>

          <div class="hero-decoration">
            <div class="orbit orbit-one"></div>
            <div class="orbit orbit-two"></div>
            <div class="center-symbol">✦</div>
            <div class="floating-symbol symbol-one">⌘</div>
            <div class="floating-symbol symbol-two">&lt;/&gt;</div>
            <div class="floating-symbol symbol-three">✧</div>
          </div>

        </section>

        <section class="content-grid">

          <article class="content-card skills-card">
            <div class="section-heading">
              <div class="heading-icon blue-icon">✧</div>

              <div>
                <span class="section-label">WHAT YOU NEED</span>
                <h2>Key Skills</h2>
              </div>
            </div>

            <p class="section-description">
              Explore the essential skills associated with this specialization.
            </p>

            <div v-if="skills.length" class="skills-grid">
              <div
                v-for="(skill, index) in skills"
                :key="index"
                class="skill-item"
              >
                <span class="skill-check">✓</span>
                <span>{{ skill }}</span>
              </div>
            </div>

            <div v-else class="empty-state">
              Skills information is not available yet.
            </div>
          </article>

          <article class="content-card journey-card">
            <div class="section-heading">
              <div class="heading-icon pink-icon">↗</div>

              <div>
                <span class="section-label">YOUR NEXT STEP</span>
                <h2>Learning Journey</h2>
              </div>
            </div>

            <p class="section-description">
              Build your knowledge step by step and develop practical experience.
            </p>

            <div class="journey-steps">
              <div class="journey-step">
                <span class="step-number">01</span>
                <div>
                  <h3>Learn the Fundamentals</h3>
                  <p>Understand the core concepts.</p>
                </div>
              </div>

              <div class="journey-step">
                <span class="step-number">02</span>
                <div>
                  <h3>Practice Your Skills</h3>
                  <p>Apply what you learn through exercises.</p>
                </div>
              </div>

              <div class="journey-step">
                <span class="step-number">03</span>
                <div>
                  <h3>Build Projects</h3>
                  <p>Create projects to demonstrate your knowledge.</p>
                </div>
              </div>
            </div>

            <RouterLink
              :to="{
                name: 'specialization-learning',
                params: { slug: route.params.slug }
              }"
              class="journey-link"
            >
              Open Learning Plan →
            </RouterLink>
          </article>

        </section>

        <section class="bottom-banner">
          <div>
            <span class="section-label">READY TO GROW?</span>
            <h2>Your future starts with one step.</h2>
            <p>Stay curious, keep learning, and turn your interests into skills.</p>
          </div>

          <RouterLink
            :to="{
              name: 'specialization-learning',
              params: { slug: route.params.slug }
            }"
            class="banner-button"
          >
            Explore Learning Plan →
          </RouterLink>
        </section>

      </template>

      <RouterView />

    </div>
  </main>
</template>

<style scoped>
.specialization-page {
  position: relative;
  isolation: isolate;
  min-height: 100vh;
  overflow: hidden;
  padding: 38px 24px 65px;
  background: #080e1c;
  color: #f4f6ff;
}

.ambient {
  position: absolute;
  z-index: -1;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  filter: blur(110px);
  opacity: 0.16;
  pointer-events: none;
}

.ambient-one {
  top: -160px;
  left: -140px;
  background: #3479f6;
}

.ambient-two {
  top: 350px;
  right: -180px;
  background: #db55a9;
}

.page-container {
  width: 100%;
  max-width: 1150px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #a9c5ff;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: color 0.2s ease;
}

.back-link:hover {
  color: #ff86ca;
}

.back-link span:first-child {
  font-size: 20px;
}

.header-label,
.section-label {
  color: #8d9fbd;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
}

.hero-card {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
  min-height: 340px;
  padding: 48px;
  overflow: hidden;
  border: 1px solid rgba(121, 159, 255, 0.22);
  border-radius: 26px;
  background:
    linear-gradient(120deg, rgba(27, 51, 91, 0.96), rgba(28, 24, 54, 0.96));
  box-shadow: 0 20px 55px rgba(0, 0, 0, 0.23);
}

.hero-content {
  position: relative;
  z-index: 2;
  max-width: 680px;
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  color: #b7ceff;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 2px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ff80c7;
  box-shadow: 0 0 12px #ff80c7;
}

.hero-card h1 {
  margin: 0 0 18px;
  color: #fff;
  font-size: clamp(34px, 5vw, 54px);
  line-height: 1.15;
  overflow-wrap: anywhere;
}

.hero-description {
  max-width: 620px;
  color: #c1cde2;
  font-size: 15px;
  line-height: 1.9;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 13px;
  margin-top: 30px;
}

.primary-button,
.secondary-button,
.banner-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 46px;
  padding: 12px 20px;
  border-radius: 11px;
  font-size: 13px;
  font-weight: 750;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.primary-button,
.banner-button {
  border: none;
  background: linear-gradient(110deg, #477ff0, #d85eac);
  color: #fff;
}

.secondary-button {
  border: 1px solid rgba(174, 194, 239, 0.25);
  background: rgba(255, 255, 255, 0.04);
  color: #dce7ff;
}

.primary-button:hover,
.secondary-button:hover,
.banner-button:hover {
  transform: translateY(-3px);
  opacity: 0.9;
}

.hero-decoration {
  position: relative;
  flex: 0 0 230px;
  width: 230px;
  height: 230px;
}

.orbit {
  position: absolute;
  inset: 20px;
  border: 1px solid rgba(144, 174, 255, 0.35);
  border-radius: 50%;
}

.orbit-two {
  inset: 0;
  border-color: rgba(255, 129, 205, 0.35);
  transform: rotate(45deg) scaleY(0.55);
}

.center-symbol {
  position: absolute;
  top: 50%;
  left: 50%;
  display: grid;
  width: 90px;
  height: 90px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 26px;
  background: linear-gradient(135deg, #477ff0, #c65bb4);
  color: white;
  font-size: 45px;
  transform: translate(-50%, -50%) rotate(-8deg);
  box-shadow: 0 0 45px rgba(104, 122, 255, 0.3);
}

.floating-symbol {
  position: absolute;
  display: grid;
  width: 43px;
  height: 43px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 13px;
  background: #192d50;
  color: #c5d6ff;
  font-size: 18px;
}

.symbol-one {
  top: 8px;
  right: 25px;
}

.symbol-two {
  bottom: 13px;
  left: 15px;
  color: #ff91cf;
}

.symbol-three {
  right: 8px;
  bottom: 42px;
  color: #ff91cf;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 22px;
  margin-top: 24px;
}

.content-card {
  padding: 30px;
  border: 1px solid rgba(121, 159, 255, 0.16);
  border-radius: 20px;
  background: rgba(16, 27, 47, 0.88);
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.14);
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 15px;
}

.heading-icon {
  display: grid;
  width: 45px;
  height: 45px;
  flex: 0 0 45px;
  place-items: center;
  border-radius: 14px;
  font-size: 22px;
}

.blue-icon {
  background: rgba(72, 125, 239, 0.15);
  color: #92b5ff;
}

.pink-icon {
  background: rgba(222, 88, 173, 0.14);
  color: #ff91cf;
}

.section-heading h2 {
  margin: 5px 0 0;
  color: #f5f7ff;
  font-size: 22px;
}

.section-description {
  margin: 0 0 24px;
  color: #9eacc5;
  font-size: 13px;
  line-height: 1.8;
}

.skills-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.skill-item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 11px 13px;
  border: 1px solid rgba(123, 157, 231, 0.15);
  border-radius: 11px;
  background: rgba(69, 107, 174, 0.09);
  color: #dce6fa;
  font-size: 13px;
  overflow-wrap: anywhere;
}

.skill-check {
  color: #ff89ca;
  font-weight: 900;
}

.journey-steps {
  display: grid;
  gap: 18px;
}

.journey-step {
  display: flex;
  align-items: flex-start;
  gap: 15px;
}

.step-number {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  place-items: center;
  border: 1px solid rgba(255, 130, 201, 0.3);
  border-radius: 11px;
  background: rgba(219, 85, 169, 0.1);
  color: #ff9ad2;
  font-size: 12px;
  font-weight: 800;
}

.journey-step h3 {
  margin: 1px 0 5px;
  color: #e9efff;
  font-size: 14px;
}

.journey-step p {
  margin: 0;
  color: #93a2bd;
  font-size: 12px;
  line-height: 1.7;
}

.journey-link {
  display: inline-block;
  margin-top: 23px;
  color: #a9c5ff;
  font-size: 13px;
  font-weight: 750;
  text-decoration: none;
}

.journey-link:hover {
  color: #ff91cf;
}

.empty-state {
  padding: 18px;
  border: 1px dashed rgba(145, 168, 211, 0.25);
  border-radius: 12px;
  color: #99a8c2;
  font-size: 13px;
}

.bottom-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 25px;
  margin-top: 24px;
  padding: 29px 32px;
  border: 1px solid rgba(218, 113, 190, 0.2);
  border-radius: 19px;
  background: linear-gradient(
    110deg,
    rgba(49, 56, 103, 0.58),
    rgba(68, 34, 78, 0.5)
  );
}

.bottom-banner h2 {
  margin: 8px 0;
  color: #fff;
  font-size: 21px;
}

.bottom-banner p {
  margin: 0;
  color: #abb6cc;
  font-size: 13px;
  line-height: 1.7;
}

.state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  padding: 35px;
  border: 1px solid rgba(121, 159, 255, 0.18);
  border-radius: 22px;
  background: rgba(16, 27, 47, 0.92);
  text-align: center;
}

.state-card h2 {
  margin: 18px 0 8px;
  color: #fff;
}

.state-card p {
  color: #9eacc5;
  line-height: 1.7;
}

.loader {
  width: 42px;
  height: 42px;
  border: 3px solid rgba(139, 166, 225, 0.2);
  border-top-color: #ff83c9;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.state-icon {
  display: grid;
  width: 48px;
  height: 48px;
  place-items: center;
  border-radius: 50%;
  background: rgba(255, 103, 142, 0.13);
  color: #ff91a9;
  font-size: 24px;
}

.error-card p {
  max-width: 600px;
}

@media (max-width: 800px) {
  .hero-decoration {
    display: none;
  }

  .content-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .specialization-page {
    padding: 25px 14px 45px;
  }

  .header-label {
    display: none;
  }

  .hero-card {
    min-height: auto;
    padding: 29px 22px;
  }

  .hero-card h1 {
    font-size: 34px;
  }

  .content-card {
    padding: 23px 19px;
  }

  .skills-grid {
    grid-template-columns: 1fr;
  }

  .bottom-banner {
    align-items: flex-start;
    flex-direction: column;
    padding: 24px 21px;
  }
}
</style>
