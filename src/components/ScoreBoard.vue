<script setup lang="ts">
import type { Score } from '../storage/score'

defineProps<{ score: Score }>()
const emit = defineEmits<{ reset: [] }>()

function confirmReset(): void {
  if (window.confirm('Quer zerar o placar?')) emit('reset')
}
</script>

<template>
  <section class="score-card" aria-label="Placar">
    <div class="score-entry">
      <span class="score-dot human-dot" aria-hidden="true"></span>
      <span class="score-name">Você</span>
      <strong>{{ score.human }}</strong>
    </div>
    <span class="score-divider" aria-hidden="true">—</span>
    <div class="score-entry">
      <span class="score-dot cpu-dot" aria-hidden="true"></span>
      <span class="score-name">CPU</span>
      <strong>{{ score.cpu }}</strong>
    </div>
    <button class="reset-score" type="button" @click="confirmReset">Zerar placar</button>
  </section>
</template>
