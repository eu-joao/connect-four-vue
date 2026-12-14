<script setup lang="ts">
import { ArrowDown } from 'lucide-vue-next'
import { computed } from 'vue'
import { COLUMNS, type Board, type Position } from '../domain/connectFour'
import Button from './ui/Button.vue'

const props = defineProps<{
  board: Board
  winningCells: Position[]
  disabled: boolean
}>()

const emit = defineEmits<{ play: [column: number] }>()
const fullColumns = computed(() => props.board[0].map((cell) => cell !== null))

function isWinningCell(row: number, column: number): boolean {
  return props.winningCells.some((cell) => cell.row === row && cell.column === column)
}
</script>

<template>
  <section aria-label="Tabuleiro do Lig 4">
    <div
      class="grid grid-cols-7 gap-1.5 px-2 pb-2.5 sm:gap-2 sm:px-3"
      role="group"
      aria-label="Escolha uma coluna"
    >
      <Button
        v-for="column in COLUMNS"
        :key="column"
        type="button"
        variant="outline"
        class="drop-button h-11 w-full px-0 text-lg"
        :disabled="disabled || fullColumns[column - 1]"
        :aria-label="`Soltar ficha na coluna ${column}`"
        @click="emit('play', column - 1)"
      >
        <ArrowDown aria-hidden="true" />
      </Button>
    </div>

    <div
      class="grid grid-rows-6 gap-1.5 rounded-2xl border border-[#344568] bg-[#273555] p-3 shadow-xl sm:gap-[9px] sm:p-4"
      aria-hidden="true"
    >
      <div
        v-for="(row, rowIndex) in board"
        :key="rowIndex"
        class="grid grid-cols-7 gap-1.5 sm:gap-[9px]"
      >
        <div
          v-for="(cell, columnIndex) in row"
          :key="columnIndex"
          class="grid aspect-square place-items-center overflow-hidden rounded-full bg-[#1e2b47] shadow-inner"
        >
          <span
            class="size-[83%] rounded-full bg-slate-100 shadow"
            :class="[
              cell === 'human'
                ? 'animate-drop-in bg-[#ef5b55] shadow-[inset_0_3px_5px_rgb(255_255_255/20%),0_2px_4px_rgb(5_10_20/18%)]'
                : '',
              cell === 'cpu'
                ? 'animate-drop-in bg-[#4f79df] shadow-[inset_0_3px_5px_rgb(255_255_255/20%),0_2px_4px_rgb(5_10_20/18%)]'
                : '',
              isWinningCell(rowIndex, columnIndex)
                ? 'outline-3 outline-amber-300 outline-offset-2'
                : '',
            ]"
          ></span>
        </div>
      </div>
    </div>
    <p class="mt-3 text-center text-[11px] text-muted-foreground">
      Toque na seta acima da coluna onde quer jogar.
    </p>
  </section>
</template>
