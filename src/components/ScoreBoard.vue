<script setup lang="ts">
import Badge from './ui/Badge.vue'
import Button from './ui/Button.vue'
import Card from './ui/Card.vue'
import CardContent from './ui/CardContent.vue'
import type { Score } from '../storage/score'

defineProps<{ score: Score }>()
const emit = defineEmits<{ reset: [] }>()

function confirmReset(): void {
  if (window.confirm('Quer zerar o placar?')) emit('reset')
}
</script>

<template>
  <Card class="my-6 max-w-md" role="group" aria-label="Placar">
    <CardContent class="flex items-center gap-3">
      <div class="flex flex-1 items-center gap-2">
        <span class="size-2.5 rounded-full bg-[#ef5b55]" aria-hidden="true"></span>
        <span class="text-xs text-muted-foreground">Você</span>
        <Badge variant="secondary" class="ml-auto h-7 px-2.5 text-base font-bold">
          {{ score.human }}
        </Badge>
      </div>
      <span class="text-muted-foreground" aria-hidden="true">—</span>
      <div class="flex flex-1 items-center gap-2">
        <span class="size-2.5 rounded-full bg-[#4f79df]" aria-hidden="true"></span>
        <span class="text-xs text-muted-foreground">CPU</span>
        <Badge variant="secondary" class="ml-auto h-7 px-2.5 text-base font-bold">
          {{ score.cpu }}
        </Badge>
      </div>
      <Button
        type="button"
        variant="ghost"
        class="reset-score h-11 shrink-0 px-3 text-xs text-muted-foreground"
        @click="confirmReset"
      >
        Zerar placar
      </Button>
    </CardContent>
  </Card>
</template>
