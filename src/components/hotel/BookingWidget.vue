<template>
  <div :class="wrap">
    <label class="block">
      <span class="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
        <IconBase name="calendar" :size="14" /> {{ t('booking.checkIn') }}
      </span>
      <input
        type="date"
        :min="today"
        :value="booking.checkIn"
        :class="fieldCls"
        @input="handleCheckIn(($event.target as HTMLInputElement).value)"
      />
    </label>
    <label class="block">
      <span class="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
        <IconBase name="calendar" :size="14" /> {{ t('booking.checkOut') }}
      </span>
      <input
        type="date"
        :min="booking.checkIn"
        :value="booking.checkOut"
        :class="fieldCls"
        @input="handleCheckOut(($event.target as HTMLInputElement).value)"
      />
    </label>
    <label class="block">
      <span class="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
        <IconBase name="users" :size="14" /> {{ t('booking.guests') }}
      </span>
      <select
        :value="booking.guests"
        :class="fieldCls"
        @change="booking.setGuests(Number(($event.target as HTMLSelectElement).value))"
      >
        <option v-for="g in [1, 2, 3, 4, 5, 6]" :key="g" :value="g" class="bg-white dark:bg-gray-dark">
          {{ t('booking.guestCount', { count: g }, g) }}
        </option>
      </select>
    </label>
    <button
      type="button"
      class="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
      @click="emit('submit')"
    >
      <IconBase name="search" :size="16" />
      {{ submitLabel ?? t('booking.search') }}
    </button>
    <p v-if="variant === 'stacked'" class="text-center text-xs text-muted">
      {{ t('booking.nights', { count: n }, n) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useBookingStore } from '@/stores/booking'
import { nights, todayISO } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

const props = withDefaults(
  defineProps<{
    variant?: 'row' | 'stacked'
    submitLabel?: string
  }>(),
  { variant: 'row' }
)

const emit = defineEmits<{ (e: 'submit'): void }>()

const { t } = useI18n()
const booking = useBookingStore()

const n = computed(() => nights(booking.checkIn, booking.checkOut))
const today = todayISO()

function handleCheckIn(v: string) {
  const co = v >= booking.checkOut ? new Date(new Date(v).getTime() + 86400000).toISOString().slice(0, 10) : booking.checkOut
  booking.setDates(v, co)
}
function handleCheckOut(v: string) {
  if (v > booking.checkIn) booking.setDates(booking.checkIn, v)
}

const fieldCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body'

const wrap = computed(() =>
  props.variant === 'row'
    ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto_auto] lg:items-end'
    : 'space-y-3'
)
</script>
