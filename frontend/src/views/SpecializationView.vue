
<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { useRoute, RouterLink, RouterView } from 'vue-router'
import { getSpecializationById } from '../http-client.js'

const route = useRoute()
const specialization = ref(null)
const loading = ref(true)
const error = ref('')
const skills = ref([])

const specializationId = computed(() => String(route.params.slug || ''))
const isLearningPage = computed(() => route.name === 'specialization-learning')

const specializationDescription = computed(() =>
  specialization.value?.description ||
  'Discover the skills, knowledge, and learning opportunities that can help you grow in this technology field.'
)

function normalizeSpecialization(response) {
  const data = response?.data ?? response
  return data?.specialization ?? data
}

function normalizeSkills(value) {
  if (Array.isArray(value)) {
    return value.map(skill =>
      typeof skill === 'string' ? skill : skill?.name || ''
    ).filter(Boolean)
  }

  if (typeof value === 'string') {
    return value.split(',').map(skill => skill.trim()).filter(Boolean)
  }

  return []
}

async function loadSpecialization() {
  loading.value = true
  error.value = ''
  specialization.value = null
  skills.value = []

  try {
    if (!specializationId.value) {
      throw new Error('Specialization ID is missing.')
    }

    const response = await getSpecializationById(specializationId.value)
    const data = normalizeSpecialization(response)

    if (!data?._id) throw new Error('Specialization not found.')

    specialization.value = data
    skills.value = normalizeSkills(data.skills)
  } catch (err) {
    console.error('Error loading specialization:', err)
    error.value = err.message || 'Unable to load specialization.'
  } finally {
    loading.value = false
  }
}

onMounted(loadSpecialization)
watch(specializationId, loadSpecialization)

function retryLoading() {
  loadSpecialization()
}
</script>

<template>
  <main class="specialization-page">
    <div class="ambient ambient-one"></div>
    <div class="ambient ambient-two"></div>

    <div class="page-container">
      <header class="page-header">
        <RouterLink :to="{ name: 'specializations' }" class="back-link">
          ← <span>All Specializations</span>
        </RouterLink>
        <span class="header-label">EXPLORE YOUR FUTURE</span>
      </header>

      <RouterView />

      <section v-if="!isLearningPage && loading" class="state-card">
        <div class="loader"></div>
        <h2>Loading specialization</h2>
        <p>Preparing your specialization details...</p>
      </section>

      <section v-else-if="!isLearningPage && error" class="state-card">
        <div class="state-icon">!</div>
        <h2>Something went wrong</h2>
        <p>{{ error }}</p>
        <button class="primary-button" @click="retryLoading">Try Again</button>
        <RouterLink :to="{ name: 'specializations' }" class="secondary-button">
          Browse Specializations
        </RouterLink>
      </section>

      <template v-else-if="!isLearningPage && specialization && !loading">
        <section class="hero-card">
          <div class="hero-content">
            <div class="eyebrow"><span class="status-dot"></span> IT CAREER PATH</div>
            <h1>{{ specialization.name }}</h1>
            <p class="hero-description">{{ specializationDescription }}</p>

            <div class="hero-actions">
              <RouterLink
                :to="{ name: 'specialization-learning', params: { slug: specializationId } }"
                class="primary-button"
              >
                Start Learning <span>→</span>
              </RouterLink>

              <RouterLink :to="{ name: 'specializations' }" class="secondary-button">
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
          <article class="content-card">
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
              <div v-for="(skill, index) in skills" :key="index" class="skill-item">
                <span class="skill-check">✓</span>
                {{ skill }}
              </div>
            </div>
            <div v-else class="empty-state">Skills information is not available yet.</div>
          </article>

          <article class="content-card">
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
                <div><h3>Learn the Fundamentals</h3><p>Understand the core concepts.</p></div>
              </div>
              <div class="journey-step">
                <span class="step-number">02</span>
                <div><h3>Practice Your Skills</h3><p>Apply what you learn through exercises.</p></div>
              </div>
              <div class="journey-step">
                <span class="step-number">03</span>
                <div><h3>Build Projects</h3><p>Create projects to demonstrate your knowledge.</p></div>
              </div>
            </div>

            <RouterLink
              :to="{ name: 'specialization-learning', params: { slug: specializationId } }"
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
            :to="{ name: 'specialization-learning', params: { slug: specializationId } }"
            class="banner-button"
          >
            Explore Learning Plan →
          </RouterLink>
        </section>
      </template>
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
  opacity: .16;
  pointer-events: none;
}
.ambient-one { top: -160px; left: -140px; background: #3479f6; }
.ambient-two { top: 350px; right: -180px; background: #db55a9; }
.page-container { width: 100%; max-width: 1150px; margin: auto; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
.back-link { display: inline-flex; gap: 10px; color: #a9c5ff; font-size: 14px; font-weight: 600; text-decoration: none; }
.back-link:hover { color: #ff86ca; }
.header-label,.section-label { color: #8d9fbd; font-size: 10px; font-weight: 800; letter-spacing: 2px; }
.hero-card {
  position: relative; display: flex; align-items: center; justify-content: space-between;
  gap: 30px; min-height: 340px; padding: 48px; overflow: hidden;
  border: 1px solid #799fff38; border-radius: 26px;
  background: linear-gradient(120deg,#1b3351f5,#1c1836f5);
  box-shadow: 0 20px 55px #0003;
}
.hero-content { position: relative; z-index: 2; max-width: 680px; }
.eyebrow { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; color: #b7ceff; font-size: 11px; font-weight: 800; letter-spacing: 2px; }
.status-dot { width: 8px; height: 8px; border-radius: 50%; background: #ff80c7; box-shadow: 0 0 12px #ff80c7; }
.hero-card h1 { margin: 0 0 18px; font-size: clamp(34px,5vw,54px); line-height: 1.15; overflow-wrap: anywhere; }
.hero-description { max-width: 620px; color: #c1cde2; font-size: 15px; line-height: 1.9; }
.hero-actions { display: flex; flex-wrap: wrap; gap: 13px; margin-top: 30px; }
.primary-button,.secondary-button,.banner-button {
  display: inline-flex; align-items: center; justify-content: center; gap: 12px;
  min-height: 46px; padding: 12px 20px; border-radius: 11px;
  font-size: 13px; font-weight: 750; text-decoration: none; cursor: pointer; transition: .2s;
}
.primary-button,.banner-button { border: 0; background: linear-gradient(110deg,#477ff0,#d85eac); color: white; }
.secondary-button { border: 1px solid #aec2ef40; background: #ffffff0a; color: #dce7ff; }
.primary-button:hover,.secondary-button:hover,.banner-button:hover { transform: translateY(-3px); opacity: .9; }
.hero-decoration { position: relative; flex: 0 0 230px; width: 230px; height: 230px; }
.orbit { position: absolute; inset: 20px; border: 1px solid #90aeff59; border-radius: 50%; }
.orbit-two { inset: 0; border-color: #ff81cd59; transform: rotate(45deg) scaleY(.55); }
.center-symbol {
  position: absolute; top: 50%; left: 50%; display: grid; width: 90px; height: 90px;
  place-items: center; border-radius: 26px; background: linear-gradient(135deg,#477ff0,#c65bb4);
  font-size: 45px; transform: translate(-50%,-50%) rotate(-8deg); box-shadow: 0 0 45px #687aff4d;
}
.floating-symbol { position: absolute; display: grid; width: 43px; height: 43px; place-items: center; border-radius: 13px; background: #192d50; color: #c5d6ff; }
.symbol-one { top: 8px; right: 25px; }
.symbol-two { bottom: 13px; left: 15px; color: #ff91cf; }
.symbol-three { right: 8px; bottom: 42px; color: #ff91cf; }
.content-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-top: 24px; }
.content-card { padding: 30px; border: 1px solid #799fff29; border-radius: 20px; background: #101b2fe0; box-shadow: 0 12px 35px #0002; }
.section-heading { display: flex; align-items: center; gap: 14px; margin-bottom: 15px; }
.heading-icon { display: grid; width: 45px; height: 45px; flex: 0 0 45px; place-items: center; border-radius: 14px; font-size: 22px; }
.blue-icon { background: #487def26; color: #92b5ff; }
.pink-icon { background: #de58ad24; color: #ff91cf; }
.section-heading h2 { margin: 5px 0 0; font-size: 22px; }
.section-description { margin: 0 0 24px; color: #9eacc5; font-size: 13px; line-height: 1.8; }
.skills-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.skill-item { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 11px 13px; border: 1px solid #7b9de726; border-radius: 11px; background: #456bae17; color: #dce6fa; font-size: 13px; overflow-wrap: anywhere; }
.skill-check { color: #ff89ca; font-weight: 900; }
.journey-steps { display: grid; gap: 18px; }
.journey-step { display: flex; align-items: flex-start; gap: 15px; }
.step-number { display: grid; width: 38px; height: 38px; flex: 0 0 38px; place-items: center; border-radius: 11px; background: #db55a91a; color: #ff9ad2; font-size: 12px; font-weight: 800; }
.journey-step h3 { margin: 1px 0 5px; font-size: 14px; }
.journey-step p { margin: 0; color: #93a2bd; font-size: 12px; line-height: 1.7; }
.journey-link { display: inline-block; margin-top: 23px; color: #a9c5ff; font-size: 13px; font-weight: 750; text-decoration: none; }
.journey-link:hover { color: #ff91cf; }
.empty-state { padding: 18px; border: 1px dashed #91a8d340; border-radius: 12px; color: #99a8c2; font-size: 13px; }
.bottom-banner { display: flex; align-items: center; justify-content: space-between; gap: 25px; margin-top: 24px; padding: 29px 32px; border: 1px solid #da71be33; border-radius: 19px; background: linear-gradient(110deg,#31386794,#44224e80); }
.bottom-banner h2 { margin: 8px 0; font-size: 21px; }
.bottom-banner p { margin: 0; color: #abb6cc; font-size: 13px; line-height: 1.7; }
.state-card { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 300px; padding: 35px; border: 1px solid #799fff2e; border-radius: 22px; background: #101b2fee; text-align: center; }
.state-card h2 { margin: 18px 0 8px; }
.state-card p { color: #9eacc5; line-height: 1.7; }
.loader { width: 42px; height: 42px; border: 3px solid #8ba6e133; border-top-color: #ff83c9; border-radius: 50%; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.state-icon { display: grid; width: 48px; height: 48px; place-items: center; border-radius: 50%; background: #ff678e21; color: #ff91a9; font-size: 24px; }
@media(max-width:800px) { .hero-decoration { display: none; } .content-grid { grid-template-columns: 1fr; } }
@media(max-width:600px) {
  .specialization-page { padding: 25px 14px 45px; }
  .header-label { display: none; }
  .hero-card { min-height: auto; padding: 29px 22px; }
  .hero-card h1 { font-size: 34px; }
  .content-card { padding: 23px 19px; }
  .skills-grid { grid-template-columns: 1fr; }
  .bottom-banner { align-items: flex-start; flex-direction: column; padding: 24px 21px; }
}
</style>
