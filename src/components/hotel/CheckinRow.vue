<template>
  <div class="surface-card flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center">
    <div class="flex flex-1 items-center gap-3">
      <Avatar :name="g?.name" size="md" />
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <p class="truncate font-semibold text-heading">{{ g?.name }}</p>
          <Badge v-if="g?.tier === 'ouro'" color="warning" icon="star">VIP</Badge>
        </div>
        <p class="truncate text-sm text-muted">{{ r.code }} · {{ rt?.name }}</p>
      </div>
    </div>
    <div class="flex flex-wrap items-center gap-4 text-sm">
      <div>
        <p class="text-xs text-muted">{{ kind === 'arrival' ? t('booking.checkOut') : t('booking.checkIn') }}</p>
        <p class="font-medium text-heading">{{ formatDate(kind === 'arrival' ? r.checkOut : r.checkIn, lang) }}</p>
      </div>
      <div>
        <p class="text-xs text-muted">{{ t('reservations.room') }}</p>
        <p class="font-medium text-heading">{{ room ? room.number : t('reservations.unassigned') }}</p>
      </div>
      <div v-if="kind === 'departure'">
        <p class="text-xs text-muted">{{ t('reservations.balance') }}</p>
        <p class="font-medium" :class="balance > 0 ? 'text-error-600' : 'text-success-600'">{{ formatCurrency(balance, lang) }}</p>
      </div>
      <button
        v-if="kind === 'arrival'"
        type="button"
        :disabled="r.status === 'checkin'"
        class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
        @click="emit('assign', r)"
      >
        <IconBase name="log-in" :size="16" /> {{ r.status === 'checkin' ? t('checkin.done') : t('checkin.doCheckIn') }}
      </button>
      <button
        v-else
        type="button"
        :disabled="r.status === 'checkout'"
        class="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:border-brand-300 disabled:opacity-50"
        @click="emit('closeAccount', r)"
      >
        <IconBase name="logout" :size="16" /> {{ r.status === 'checkout' ? t('checkin.done') : t('checkin.doCheckOut') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePmsStore } from '@/stores/pms'
import { guestById, roomTypeById, roomById } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { Reservation } from '@/data/types'

const props = defineProps<{ r: Reservation; kind: 'arrival' | 'departure' }>()
const emit = defineEmits<{
  (e: 'assign', r: Reservation): void
  (e: 'closeAccount', r: Reservation): void
}>()

const { t, locale } = useI18n()
const lang = computed(() => locale.value)
const pms = usePmsStore()

const g = computed(() => guestById(pms.guests, props.r.guestId))
const rt = computed(() => roomTypeById(pms.roomTypes, props.r.roomTypeId))
const room = computed(() => roomById(pms.rooms, props.r.roomId))
const balance = computed(() => props.r.total - props.r.paid)
</script>
