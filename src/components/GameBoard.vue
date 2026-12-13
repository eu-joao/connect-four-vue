<script setup lang="ts">
import { computed } from 'vue'
import { COLUMNS, type Board, type Position } from '../domain/connectFour'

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
  <section class="board-area" aria-label="Tabuleiro do Lig 4">
    <div class="column-actions" aria-label="Escolha uma coluna">
      <button
        v-for="column in COLUMNS"
        :key="column"
        class="drop-button"
        type="button"
        :disabled="disabled || fullColumns[column - 1]"
        :aria-label="`Soltar ficha na coluna ${column}`"
        @click="emit('play', column - 1)"
      >
        <span aria-hidden="true">↓</span>
      </button>
    </div>

    <div class="board" role="grid" aria-label="Tabuleiro, seis linhas por sete colunas">
      <div v-for="(row, rowIndex) in board" :key="rowIndex" class="board-row" role="row">
        <div
          v-for="(cell, columnIndex) in row"
          :key="columnIndex"
          class="cell"
          role="gridcell"
          :aria-label="`Linha ${rowIndex + 1}, coluna ${columnIndex + 1}: ${cell === 'human' ? 'vermelha' : cell === 'cpu' ? 'azul' : 'vazia'}`"
        >
          <span
            class="disc"
            :class="[
              cell === 'human' ? 'disc-human' : '',
              cell === 'cpu' ? 'disc-cpu' : '',
              isWinningCell(rowIndex, columnIndex) ? 'disc-winning' : '',
            ]"
          ></span>
        </div>
      </div>
    </div>
    <p class="board-hint">Toque na seta acima da coluna onde quer jogar.</p>
  </section>
</template>
