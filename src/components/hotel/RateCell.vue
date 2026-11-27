<template>
  <button
    type="button"
    class="flex w-full flex-col items-center gap-0.5 rounded-lg border px-2 py-2 text-center text-xs transition"
    :class="tone"
    @click="emit('select', entry)"
  >
    <span class="font-semibold text-heading">{{ formatCurrency(entry.rate, lang) }}</span>
    <span v-if="entry.closed" class="font-medium">—</span>
    <span v-else class="text-muted">{{ entry.available }}</span>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatCurrency } from '@/lib/format'
import type { RateEntry } from '@/data/types'

const props = defineProps<{ entry: RateEntry; lang: string }>()
const emit = defineEmits<{ (e: 'select', entry: RateEntry): void }>()

const tone = computed(() => {
  if (props.entry.closed) return 'border-error-200 bg-error-50 text-error-600 dark:border-error-500/30 dark:bg-error-500/10'
  if (props.entry.available === 0) return 'border-warning-200 bg-warning-50 text-warning-700 dark:border-warning-500/30 dark:bg-warning-500/10'
  return 'border-themed hover:border-brand-300 hover:bg-brand-50/40 dark:hover:bg-brand-500/5'
})
</script>
