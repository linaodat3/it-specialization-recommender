<script setup>
const props = defineProps({
  question: { type: String, required: true },
  answers: { type: Array, required: true },
  selectedAnswer: { type: String, default: '' }
})

const emit = defineEmits(['answer-selected'])
</script>

<template>
  <div class="question-card">
    <h2>{{ props.question }}</h2>

    <button
      v-for="answer in props.answers"
      :key="answer"
      class="answer-option"
      :class="{ selected: props.selectedAnswer === answer }"
      @click="emit('answer-selected', answer)"
    >
      {{ answer }}
    </button>
  </div>
</template>

<style scoped>
.question-card {
  padding: 26px;
  background: #101827;
  color: #EAF2FF;
  border: 1px solid #203B5C;
  border-radius: 16px;
  box-shadow: 0 0 24px rgba(0, 142, 214, 0.1);
}

h2 {
  margin: 0 0 22px;
  color: #EAF2FF;
  line-height: 1.6;
}

.answer-option {
  display: block;
  width: 100%;
  margin: 12px 0;
  padding: 14px 16px;
  color: #A8B9D6;
  text-align: left;
  font: inherit;
  background: #090D16;
  border: 1px solid #203B5C;
  border-radius: 10px;
  cursor: pointer;
  transition:
    border-color 0.2s,
    background 0.2s,
    box-shadow 0.2s,
    transform 0.2s;
}

.answer-option:hover {
  border-color: #008ED6;
  background: #111F32;
  transform: translateY(-1px);
}

.answer-option.selected {
  color: #FFFFFF;
  border-color: #FF2D95;
  background: rgba(255, 45, 149, 0.1);
  box-shadow:
    0 0 8px rgba(255, 45, 149, 0.3),
    inset 0 0 12px rgba(255, 45, 149, 0.05);
}

.answer-option:focus-visible {
  outline: 2px solid #008ED6;
  outline-offset: 3px;
}
</style>
