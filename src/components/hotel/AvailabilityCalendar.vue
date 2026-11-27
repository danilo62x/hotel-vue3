<template>
  <div>
    <div class="grid grid-cols-7 gap-2">
      <button
        v-for="e in entries"
        :key="e.date"
        type="button"
        :disabled="isDisabled(e)"
        class="flex flex-col items-center rounded-lg border px-1 py-2 text-center transition"
        :class="cellClass(e)"
        @click="emit('pick', e.date)"
      >
        <span class="text-[10px]" :class="inStay(e) ? 'text-white/80' : 'text-muted'">{{ formatWeekday(e.date, lang) }}</span>
        <span class="text-sm font-semibold" :class="inStay(e) ? 'text-white' : 'text-heading'">{{ dayOf(e.date) }}</span>
        <span class="text-[10px]" :class="inStay(e) ? 'text-white/90' : 'text-muted'">
          {{ isDisabled(e) ? '—' : formatCurrency(e.rate, lang) }}
        </span>
      </button>
    </div>
    <div class="mt-3 flex flex-wrap gap-4 text-xs text-muted">
      <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-brand-500" /> {{ t('rates.selected') }}</span>
      <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-gray-300 dark:bg-gray-600" /> {{ t('rates.unavailable') }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { formatCurrency, formatWeekday } from '@/lib/format'
import type { RateEntry } from '@/data/types'

const props = defineProps<{
  entries: RateEntry[]
  lang: string
  selectedCheckIn?: string
  selectedCheckOut?: string
}>()

const emit = defineEmits<{ (e: 'pick', date: string): void }>()

const { t } = useI18n()

function inStay(e: RateEntry) {
  return Boolean(
    props.selectedCheckIn && props.selectedCheckOut && e.date >= props.selectedCheckIn && e.date < props.selectedCheckOut
  )
}
function isDisabled(e: RateEntry) {
  return e.closed || e.available === 0
}
function dayOf(date: string) {
  return new Date(date + 'T00:00:00').getDate()
}
function cellClass(e: RateEntry) {
  if (isDisabled(e)) return 'cursor-not-allowed border-themed opacity-40'
  if (inStay(e)) return 'border-brand-500 bg-brand-500 text-white'
  return 'border-themed hover:border-brand-300'
}
</script>
